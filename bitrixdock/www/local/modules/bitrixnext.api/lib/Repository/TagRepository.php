<?php

namespace Bitrixnext\Api\Repository;

use Bitrix\Main\ORM\Data\AddResult;
use Bitrixnext\Api\Internals\TagTable;

class TagRepository
{
	public function getByCode(string $code): ?array
	{
		$row = TagTable::getList([
			'filter' => ['=CODE' => $code],
			'limit' => 1,
		])->fetch();
		return $row ?: null;
	}

	public function listAll(int $limit = 200): array
	{
		$list = TagTable::getList([
			'order' => ['NAME' => 'ASC'],
			'limit' => $limit,
		]);
		$rows = [];
		while ($r = $list->fetch()) {
			$rows[] = $r;
		}
		return $rows;
	}

	public function add(array $fields): AddResult
	{
		return TagTable::add($fields);
	}
}
