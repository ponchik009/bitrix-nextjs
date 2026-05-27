<?php

namespace Bitrixnext\Api\Support;

use Bitrixnext\Api\Service\AuthService;

final class UserPresenter
{
	/**
	 * @return array{id: int, login: string, name: string}
	 */
	public static function brief(int $userId): array
	{
		if ($userId <= 0) {
			return [
				'id' => 0,
				'login' => '',
				'name' => 'Гость',
			];
		}
		$profile = AuthService::createDefault()->getUserProfile($userId);
		if (!$profile) {
			return [
				'id' => $userId,
				'login' => '',
				'name' => 'Пользователь #' . $userId,
			];
		}
		$name = trim((string)($profile['name'] ?? ''));
		$login = (string)($profile['login'] ?? '');
		return [
			'id' => (int)$profile['id'],
			'login' => $login,
			'name' => $name !== '' ? $name : $login,
		];
	}
}
