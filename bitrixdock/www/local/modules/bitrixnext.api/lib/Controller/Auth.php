<?php

namespace Bitrixnext\Api\Controller;

use Bitrix\Main\Engine\ActionFilter;
use Bitrixnext\Api\Service\AuthService;

final class Auth extends JsonApiController
{
	use ApiActionTrait;

	public function configureActions()
	{
		$post = [
			ActionFilter\HttpMethod::METHOD_POST,
			ActionFilter\HttpMethod::METHOD_OPTIONS,
		];
		$get = [
			ActionFilter\HttpMethod::METHOD_GET,
			ActionFilter\HttpMethod::METHOD_OPTIONS,
		];
		$publicPost = [
			new ActionFilter\HttpMethod($post),
			new ActionFilter\Csrf(false),
		];
		return [
			'login' => ['prefilters' => $publicPost],
			'register' => ['prefilters' => $publicPost],
			'refresh' => ['prefilters' => $publicPost],
			'logout' => ['prefilters' => $publicPost],
			'me' => ['prefilters' => $this->prefiltersAuthRead($get)],
		];
	}

	public function loginAction(): array
	{
		try {
			$body = $this->decodeJsonBody();
			$login = trim((string)($body['login'] ?? $body['email'] ?? ''));
			$password = (string)($body['password'] ?? '');
			if ($login === '' || $password === '') {
				$this->setHttpStatus(400);
				return ['ok' => false, 'error' => 'LOGIN_PASSWORD_REQUIRED'];
			}
			$data = AuthService::createDefault()->login($login, $password);
			return ['ok' => true] + $data;
		} catch (\Bitrix\Main\SystemException $e) {
			$code = $e->getMessage();
			if (in_array($code, ['INVALID_CREDENTIALS', 'CAPTCHA_REQUIRED'], true)) {
				$this->setHttpStatus(401);
				return ['ok' => false, 'error' => $code];
			}
			if (in_array($code, ['TOKEN_ISSUE_FAILED', 'REFRESH_TOKEN_STORAGE_FAILED'], true)) {
				$this->setHttpStatus(500);
				return ['ok' => false, 'error' => $code];
			}
			return $this->handleServiceException($e);
		}
	}

	public function registerAction(): array
	{
		try {
			$body = $this->decodeJsonBody();
			$data = AuthService::createDefault()->register(
				trim((string)($body['login'] ?? '')),
				trim((string)($body['email'] ?? '')),
				(string)($body['password'] ?? ''),
				isset($body['name']) ? (string)$body['name'] : null,
			);
			$this->setHttpStatus(201);
			return ['ok' => true] + $data;
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}

	public function refreshAction(): array
	{
		try {
			$body = $this->decodeJsonBody();
			$token = (string)($body['refresh_token'] ?? '');
			if ($token === '') {
				$this->setHttpStatus(400);
				return ['ok' => false, 'error' => 'REFRESH_TOKEN_REQUIRED'];
			}
			$data = AuthService::createDefault()->refresh($token);
			return ['ok' => true] + $data;
		} catch (\Bitrix\Main\SystemException $e) {
			if (in_array($e->getMessage(), ['INVALID_REFRESH_TOKEN', 'REFRESH_TOKEN_EXPIRED', 'INVALID_TOKEN', 'TOKEN_EXPIRED'], true)) {
				$this->setHttpStatus(401);
				return ['ok' => false, 'error' => $e->getMessage()];
			}
			return $this->handleServiceException($e);
		}
	}

	public function logoutAction(): array
	{
		$body = $this->decodeJsonBody();
		$token = (string)($body['refresh_token'] ?? '');
		if ($token !== '') {
			AuthService::createDefault()->logout($token);
		}
		return ['ok' => true];
	}

	public function meAction(): array
	{
		$profile = AuthService::createDefault()->getUserProfile($this->viewerId());
		if (!$profile) {
			$this->setHttpStatus(404);
			return ['ok' => false, 'error' => 'USER_NOT_FOUND'];
		}
		return ['ok' => true, 'user' => $profile];
	}
}
