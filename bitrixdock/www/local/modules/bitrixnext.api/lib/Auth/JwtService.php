<?php

namespace Bitrixnext\Api\Auth;

use Bitrix\Main\SystemException;

/**
 * Минимальная реализация JWT (HS256) без внешних зависимостей.
 */
final class JwtService
{
	public const TYPE_ACCESS = 'access';
	public const TYPE_REFRESH = 'refresh';

	public function issueAccessToken(int $userId): string
	{
		return $this->encode($userId, self::TYPE_ACCESS, JwtConfig::accessTtl());
	}

	public function issueRefreshToken(int $userId): string
	{
		return $this->encode($userId, self::TYPE_REFRESH, JwtConfig::refreshTtl());
	}

	/**
	 * @return array{sub: int, typ: string, iat: int, exp: int}
	 */
	public function decode(string $token, ?string $expectedType = null): array
	{
		$parts = explode('.', $token);
		if (count($parts) !== 3) {
			throw new SystemException('INVALID_TOKEN');
		}
		[$h64, $p64, $s64] = $parts;
		$header = $this->jsonDecode($this->base64UrlDecode($h64));
		if (($header['alg'] ?? '') !== 'HS256') {
			throw new SystemException('INVALID_TOKEN');
		}
		$signature = $this->base64UrlDecode($s64);
		$expectedSig = hash_hmac('sha256', $h64 . '.' . $p64, JwtConfig::secret(), true);
		if (!hash_equals($expectedSig, $signature)) {
			throw new SystemException('INVALID_TOKEN');
		}
		/** @var array{sub?: int, typ?: string, iat?: int, exp?: int} $payload */
		$payload = $this->jsonDecode($this->base64UrlDecode($p64));
		$exp = (int)($payload['exp'] ?? 0);
		if ($exp < time()) {
			throw new SystemException('TOKEN_EXPIRED');
		}
		if ($expectedType !== null && ($payload['typ'] ?? '') !== $expectedType) {
			throw new SystemException('INVALID_TOKEN');
		}
		$sub = (int)($payload['sub'] ?? 0);
		if ($sub <= 0) {
			throw new SystemException('INVALID_TOKEN');
		}
		return [
			'sub' => $sub,
			'typ' => (string)($payload['typ'] ?? ''),
			'iat' => (int)($payload['iat'] ?? 0),
			'exp' => $exp,
		];
	}

	private function encode(int $userId, string $type, int $ttl): string
	{
		$iat = time();
		$header = $this->base64UrlEncode($this->jsonEncode(['alg' => 'HS256', 'typ' => 'JWT']));
		$payload = $this->base64UrlEncode($this->jsonEncode([
			'sub' => $userId,
			'typ' => $type,
			'iat' => $iat,
			'exp' => $iat + $ttl,
		]));
		$signature = $this->base64UrlEncode(
			hash_hmac('sha256', $header . '.' . $payload, JwtConfig::secret(), true)
		);
		return $header . '.' . $payload . '.' . $signature;
	}

	private function base64UrlEncode(string $data): string
	{
		return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
	}

	private function base64UrlDecode(string $data): string
	{
		$pad = 4 - (strlen($data) % 4);
		if ($pad < 4) {
			$data .= str_repeat('=', $pad);
		}
		$decoded = base64_decode(strtr($data, '-_', '+/'), true);
		if ($decoded === false) {
			throw new SystemException('INVALID_TOKEN');
		}
		return $decoded;
	}

	private function jsonEncode(array $data): string
	{
		return (string)json_encode($data, JSON_UNESCAPED_UNICODE);
	}

	/**
	 * @return array<string, mixed>
	 */
	private function jsonDecode(string $json): array
	{
		try {
			$data = json_decode($json, true, 512, JSON_THROW_ON_ERROR);
		} catch (\JsonException $e) {
			throw new SystemException('INVALID_TOKEN');
		}
		return is_array($data) ? $data : [];
	}
}
