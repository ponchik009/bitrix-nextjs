<?php

namespace Bitrixnext\Api\Support;

use Bitrix\Main\Config\Configuration;

final class ApiLog
{
	/**
	 * @param array<string, mixed> $context
	 */
	public static function info(string $channel, array $context = []): void
	{
		self::write('INFO', $channel, $context);
	}

	/**
	 * @param array<string, mixed> $context
	 */
	public static function error(string $channel, array $context = []): void
	{
		self::write('ERROR', $channel, $context);
	}

	/**
	 * @param array<string, mixed> $context
	 */
	private static function write(string $level, string $channel, array $context): void
	{
		if (!self::isEnabled()) {
			return;
		}

		unset($context['password'], $context['refresh_token'], $context['access_token']);

		$line = sprintf(
			"[%s] %s %s %s\n",
			date('c'),
			$level,
			$channel,
			(string)json_encode($context, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE)
		);

		$dir = (string)($_SERVER['DOCUMENT_ROOT'] ?? '') . '/local/logs';
		if (!is_dir($dir)) {
			@mkdir($dir, defined('BX_DIR_PERMISSIONS') ? BX_DIR_PERMISSIONS : 0755, true);
		}
		@file_put_contents($dir . '/api.log', $line, FILE_APPEND | LOCK_EX);
	}

	private static function isEnabled(): bool
	{
		$env = getenv('BITRIXNEXT_API_DEBUG');
		if ($env === '1' || $env === 'true') {
			return true;
		}
		$cfg = Configuration::getInstance()->get('bitrixnext_api');
		return is_array($cfg) && !empty($cfg['api_debug']);
	}
}
