<?php

namespace Bitrixnext\Api\Repository;

use Bitrix\Main\ORM\Data\AddResult;
use Bitrixnext\Api\Internals\GroupMemberTable;

class GroupMemberRepository
{
	/**
	 * @return list<int>
	 */
	public function listGroupIdsForUser(int $userId): array
	{
		$list = GroupMemberTable::getList([
			'filter' => ['=USER_ID' => $userId],
			'select' => ['GROUP_ID'],
		]);
		$ids = [];
		while ($r = $list->fetch()) {
			$ids[] = (int)$r['GROUP_ID'];
		}
		return $ids;
	}

	public function findMembership(int $userId, int $groupId): ?array
	{
		$row = GroupMemberTable::getList([
			'filter' => ['=USER_ID' => $userId, '=GROUP_ID' => $groupId],
			'limit' => 1,
		])->fetch();
		return $row ?: null;
	}

	public function hasMinRole(int $userId, int $groupId, int $minRole): bool
	{
		$m = $this->findMembership($userId, $groupId);
		if (!$m) {
			return false;
		}
		return (int)$m['ROLE'] >= $minRole;
	}

	public function add(array $fields): AddResult
	{
		return GroupMemberTable::add($fields);
	}

	/**
	 * @return list<array<string,mixed>>
	 */
	public function listByGroupId(int $groupId): array
	{
		$list = GroupMemberTable::getList([
			'filter' => ['=GROUP_ID' => $groupId],
			'order' => ['ROLE' => 'DESC', 'ID' => 'ASC'],
		]);
		$rows = [];
		while ($r = $list->fetch()) {
			$rows[] = $r;
		}
		return $rows;
	}
}
