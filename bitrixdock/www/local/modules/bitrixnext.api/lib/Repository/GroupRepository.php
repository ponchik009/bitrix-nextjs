<?php

namespace Bitrixnext\Api\Repository;

use Bitrix\Main\ORM\Data\AddResult;
use Bitrixnext\Api\Internals\GroupTable;

class GroupRepository
{
	public function getById(int $id): ?array
	{
		$row = GroupTable::getByPrimary($id)->fetch();
		return $row ?: null;
	}

	public function getByCode(string $code): ?array
	{
		$row = GroupTable::getList([
			'filter' => ['=CODE' => $code, '=ACTIVE' => 'Y'],
			'limit' => 1,
		])->fetch();
		return $row ?: null;
	}

	public function listActive(): array
	{
		$list = GroupTable::getList([
			'filter' => ['=ACTIVE' => 'Y'],
			'order' => ['ID' => 'DESC'],
		]);
		$rows = [];
		while ($r = $list->fetch()) {
			$rows[] = $r;
		}
		return $rows;
	}

	/**
	 * @param list<int> $ids
	 */
	public function listByIds(array $ids): array
	{
		$ids = array_values(array_filter(array_map('intval', $ids)));
		if ($ids === []) {
			return [];
		}
		$list = GroupTable::getList([
			'filter' => ['@ID' => $ids, '=ACTIVE' => 'Y'],
			'order' => ['ID' => 'DESC'],
		]);
		$rows = [];
		while ($r = $list->fetch()) {
			$rows[] = $r;
		}
		return $rows;
	}

	public function add(array $fields): AddResult
	{
		return GroupTable::add($fields);
	}
}
