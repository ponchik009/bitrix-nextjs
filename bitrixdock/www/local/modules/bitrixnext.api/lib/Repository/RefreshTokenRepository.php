<?php

namespace Bitrixnext\Api\Repository;

use Bitrix\Main\ORM\Data\AddResult;
use Bitrix\Main\Type\DateTime;
use Bitrixnext\Api\Internals\RefreshTokenTable;

class RefreshTokenRepository
{
	public function getByHash(string $hash): ?array
	{
		$row = RefreshTokenTable::getList([
			'filter' => ['=TOKEN_HASH' => $hash],
			'limit' => 1,
		])->fetch();
		return $row ?: null;
	}

	public function add(int $userId, string $hash, DateTime $expiresAt): AddResult
	{
		return RefreshTokenTable::add([
			'USER_ID' => $userId,
			'TOKEN_HASH' => $hash,
			'DATE_CREATE' => new DateTime(),
			'EXPIRES_AT' => $expiresAt,
		]);
	}

	public function revoke(int $id): void
	{
		RefreshTokenTable::update($id, ['REVOKED_AT' => new DateTime()]);
	}

	public function revokeAllForUser(int $userId): void
	{
		$res = RefreshTokenTable::getList([
			'filter' => ['=USER_ID' => $userId, '=REVOKED_AT' => null],
		]);
		$now = new DateTime();
		while ($row = $res->fetch()) {
			RefreshTokenTable::update((int)$row['ID'], ['REVOKED_AT' => $now]);
		}
	}
}
