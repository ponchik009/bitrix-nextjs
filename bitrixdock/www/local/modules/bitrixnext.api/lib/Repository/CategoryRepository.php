<?php

namespace Bitrixnext\Api\Repository;

use Bitrix\Main\ORM\Data\AddResult;
use Bitrixnext\Api\Internals\CategoryTable;

class CategoryRepository
{
	public function getById(int $id): ?array
	{
		$row = CategoryTable::getByPrimary($id)->fetch();
		return $row ?: null;
	}

	public function listActive(): array
	{
		$list = CategoryTable::getList([
			'filter' => ['=ACTIVE' => 'Y'],
			'order' => ['SORT' => 'ASC', 'ID' => 'ASC'],
		]);
		$rows = [];
		while ($r = $list->fetch()) {
			$rows[] = $r;
		}
		return $rows;
	}

	public function add(array $fields): AddResult
	{
		return CategoryTable::add($fields);
	}
}
