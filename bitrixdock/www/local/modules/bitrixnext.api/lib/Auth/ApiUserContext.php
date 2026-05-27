<?php

namespace Bitrixnext\Api\Auth;

/**
 * Идентификатор пользователя API-запроса (JWT), независимо от сессии Bitrix.
 */
final class ApiUserContext
{
	private static ?int $userId = null;

	public static function setUserId(int $userId): void
	{
		self::$userId = $userId > 0 ? $userId : null;
	}

	public static function getUserId(): int
	{
		return self::$userId ?? 0;
	}

	public static function reset(): void
	{
		self::$userId = null;
	}
}
