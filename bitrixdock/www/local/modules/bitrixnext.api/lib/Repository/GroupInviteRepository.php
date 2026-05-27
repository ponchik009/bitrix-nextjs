<?php

namespace Bitrixnext\Api\Repository;

use Bitrix\Main\ORM\Data\AddResult;
use Bitrixnext\Api\Internals\GroupInviteTable;

class GroupInviteRepository
{
	public function getByTokenHash(string $hash): ?array
	{
		$row = GroupInviteTable::getList([
			'filter' => ['=TOKEN_HASH' => $hash],
			'limit' => 1,
		])->fetch();
		return $row ?: null;
	}

	public function add(array $fields): AddResult
	{
		return GroupInviteTable::add($fields);
	}

	public function markUsed(int $id, int $userId, \Bitrix\Main\Type\DateTime $usedAt): void
	{
		$r = GroupInviteTable::update($id, [
			'USED_AT' => $usedAt,
			'USED_BY_USER_ID' => $userId,
		]);
		if (!$r->isSuccess()) {
			throw new \Bitrix\Main\SystemException(implode('; ', $r->getErrorMessages()));
		}
	}
}
