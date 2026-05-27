<?php

namespace Bitrixnext\Api\Service;

use Bitrix\Main\Loader;
use Bitrix\Main\SystemException;
use Bitrix\Main\Type\DateTime;
use Bitrix\Main\UserTable;
use Bitrixnext\Api\Auth\JwtConfig;
use Bitrixnext\Api\Auth\JwtService;
use Bitrixnext\Api\Repository\RefreshTokenRepository;
use Bitrixnext\Api\Support\ApiLog;
use CUser;

final class AuthService
{
	public function __construct(
		private JwtService $jwt,
		private RefreshTokenRepository $refreshTokens,
	) {
	}

	public static function createDefault(): self
	{
		return new self(new JwtService(), new RefreshTokenRepository());
	}

	/**
	 * @return array{access_token: string, refresh_token: string, expires_in: int, token_type: string, user: array<string, mixed>}
	 */
	public function login(string $login, string $password): array
	{
		$this->bootstrapAuth();
		$resolvedLogin = $this->resolveLoginIdentifier($login);
		ApiLog::info('auth.login.attempt', [
			'input' => $login,
			'resolved_login' => $resolvedLogin,
		]);

		global $USER;
		$result = $USER->Login($resolvedLogin, $password, 'N', 'Y');

		if ($result !== true) {
			ApiLog::error('auth.login.failed', [
				'resolved_login' => $resolvedLogin,
				'result' => $this->formatLoginResult($result),
			]);
			throw new SystemException($this->mapLoginFailureCode($result));
		}

		$userId = (int)$USER->GetID();
		if ($userId <= 0) {
			ApiLog::error('auth.login.empty_user_id', ['resolved_login' => $resolvedLogin]);
			throw new SystemException('INVALID_CREDENTIALS');
		}

		ApiLog::info('auth.login.success', ['user_id' => $userId]);
		return $this->issueTokenPair($userId);
	}

	/**
	 * @return array{access_token: string, refresh_token: string, expires_in: int, token_type: string, user: array<string, mixed>}
	 */
	public function register(string $login, string $email, string $password, ?string $name = null): array
	{
		$this->bootstrapAuth();
		if ($login === '' || $email === '' || $password === '') {
			throw new SystemException('REGISTER_FIELDS_REQUIRED');
		}
		$user = new CUser();
		$fields = [
			'LOGIN' => $login,
			'EMAIL' => $email,
			'PASSWORD' => $password,
			'CONFIRM_PASSWORD' => $password,
			'ACTIVE' => 'Y',
		];
		if ($name !== null && $name !== '') {
			$fields['NAME'] = $name;
		}
		$id = (int)$user->Add($fields);
		if ($id <= 0) {
			ApiLog::error('auth.register.failed', ['login' => $login, 'error' => $user->LAST_ERROR]);
			throw new SystemException($user->LAST_ERROR ?: 'REGISTER_FAILED');
		}
		ApiLog::info('auth.register.success', ['user_id' => $id]);
		return $this->issueTokenPair($id);
	}

	/**
	 * @return array{access_token: string, refresh_token: string, expires_in: int, token_type: string, user: array<string, mixed>}
	 */
	public function refresh(string $refreshToken): array
	{
		$payload = $this->jwt->decode($refreshToken, JwtService::TYPE_REFRESH);
		$hash = hash('sha256', $refreshToken, false);
		$row = $this->refreshTokens->getByHash($hash);
		if (!$row || !empty($row['REVOKED_AT'])) {
			throw new SystemException('INVALID_REFRESH_TOKEN');
		}
		$expires = $row['EXPIRES_AT'];
		$expiresTs = $expires instanceof DateTime
			? $expires->getTimestamp()
			: strtotime((string)$expires);
		if ($expiresTs !== false && $expiresTs < time()) {
			throw new SystemException('REFRESH_TOKEN_EXPIRED');
		}
		if ((int)$row['USER_ID'] !== $payload['sub']) {
			throw new SystemException('INVALID_REFRESH_TOKEN');
		}
		$this->refreshTokens->revoke((int)$row['ID']);
		return $this->issueTokenPair($payload['sub']);
	}

	public function logout(string $refreshToken): void
	{
		try {
			$this->jwt->decode($refreshToken, JwtService::TYPE_REFRESH);
		} catch (SystemException $e) {
			return;
		}
		$hash = hash('sha256', $refreshToken, false);
		$row = $this->refreshTokens->getByHash($hash);
		if ($row && empty($row['REVOKED_AT'])) {
			$this->refreshTokens->revoke((int)$row['ID']);
		}
	}

	/**
	 * @return array<string, mixed>|null
	 */
	public function getUserProfile(int $userId): ?array
	{
		if ($userId <= 0) {
			return null;
		}
		$this->ensureMain();
		$row = CUser::GetByID($userId)->Fetch();
		if (!$row) {
			return null;
		}
		return [
			'id' => (int)$row['ID'],
			'login' => (string)$row['LOGIN'],
			'email' => (string)$row['EMAIL'],
			'name' => trim((string)$row['NAME'] . ' ' . (string)$row['LAST_NAME']),
			'first_name' => (string)$row['NAME'],
			'last_name' => (string)$row['LAST_NAME'],
		];
	}

	private function bootstrapAuth(): void
	{
		$this->ensureMain();
		global $USER, $APPLICATION;
		if (!($USER instanceof CUser)) {
			$USER = new CUser();
		}
		if (!isset($APPLICATION) || !is_object($APPLICATION)) {
			$APPLICATION = new \CMain();
		}
	}

	private function resolveLoginIdentifier(string $loginOrEmail): string
	{
		$loginOrEmail = trim($loginOrEmail);
		if ($loginOrEmail === '' || !str_contains($loginOrEmail, '@')) {
			return $loginOrEmail;
		}

		$row = UserTable::getList([
			'filter' => [
				'=EMAIL' => $loginOrEmail,
				'ACTIVE' => 'Y',
			],
			'select' => ['LOGIN'],
			'limit' => 1,
		])->fetch();

		if (is_array($row) && !empty($row['LOGIN'])) {
			return (string)$row['LOGIN'];
		}

		// На случай, если ввели email, совпадающий с LOGIN
		return $loginOrEmail;
	}

	/**
	 * @param mixed $result
	 */
	private function formatLoginResult($result): string
	{
		if ($result === false) {
			return 'false';
		}
		if ($result === true) {
			return 'true';
		}
		if (is_array($result)) {
			return strip_tags((string)($result['MESSAGE'] ?? json_encode($result)));
		}
		return (string)$result;
	}

	/**
	 * @param mixed $result
	 */
	private function mapLoginFailureCode($result): string
	{
		$msg = is_array($result) ? strip_tags((string)($result['MESSAGE'] ?? '')) : '';
		if (stripos($msg, 'captcha') !== false || stripos($msg, 'капч') !== false) {
			return 'CAPTCHA_REQUIRED';
		}
		return 'INVALID_CREDENTIALS';
	}

	/**
	 * @return array{access_token: string, refresh_token: string, expires_in: int, token_type: string, user: array<string, mixed>}
	 */
	private function issueTokenPair(int $userId): array
	{
		try {
			$access = $this->jwt->issueAccessToken($userId);
			$refresh = $this->jwt->issueRefreshToken($userId);
		} catch (\Throwable $e) {
			ApiLog::error('auth.token.issue_failed', ['user_id' => $userId, 'error' => $e->getMessage()]);
			throw new SystemException('TOKEN_ISSUE_FAILED');
		}

		$hash = hash('sha256', $refresh, false);
		$expiresAt = DateTime::createFromPhp(
			(new \DateTime('@' . time()))->modify('+' . JwtConfig::refreshTtl() . ' seconds')
		);
		$res = $this->refreshTokens->add($userId, $hash, $expiresAt);
		if (!$res->isSuccess()) {
			ApiLog::error('auth.refresh_token.db_failed', [
				'user_id' => $userId,
				'errors' => $res->getErrorMessages(),
			]);
			throw new SystemException('REFRESH_TOKEN_STORAGE_FAILED');
		}

		$profile = $this->getUserProfile($userId);
		return [
			'access_token' => $access,
			'refresh_token' => $refresh,
			'expires_in' => JwtConfig::accessTtl(),
			'token_type' => 'Bearer',
			'user' => $profile ?? ['id' => $userId],
		];
	}

	private function ensureMain(): void
	{
		if (!Loader::includeModule('main')) {
			throw new SystemException('MAIN_MODULE_REQUIRED');
		}
	}
}
