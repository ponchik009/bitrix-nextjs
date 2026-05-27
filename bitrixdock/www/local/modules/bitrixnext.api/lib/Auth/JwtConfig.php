<?php

namespace Bitrixnext\Api\Auth;

use Bitrix\Main\Config\Configuration;

final class JwtConfig
{
	public static function secret(): string
	{
		$cfg = self::moduleConfig();
		$secret = (string)($cfg['jwt_secret'] ?? '');
		if ($secret !== '') {
			return $secret;
		}
		$env = getenv('BITRIXNEXT_JWT_SECRET');
		if (is_string($env) && $env !== '') {
			return $env;
		}
		return 'bitrixnext-dev-secret-change-in-production';
	}

	public static function accessTtl(): int
	{
		$cfg = self::moduleConfig();
		return max(60, (int)($cfg['jwt_access_ttl'] ?? 900));
	}

	public static function refreshTtl(): int
	{
		$cfg = self::moduleConfig();
		return max(3600, (int)($cfg['jwt_refresh_ttl'] ?? 604800));
	}

	/**
	 * @return array<string, mixed>
	 */
	private static function moduleConfig(): array
	{
		$v = Configuration::getInstance()->get('bitrixnext_api');
		return is_array($v) ? $v : [];
	}
}
