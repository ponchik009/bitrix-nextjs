<?php

namespace Bitrixnext\Api\Repository;

use Bitrix\Main\ORM\Data\AddResult;
use Bitrixnext\Api\Internals\CommentTable;

class CommentRepository
{
	public function listByArticle(int $articleId): array
	{
		$list = CommentTable::getList([
			'filter' => ['=ARTICLE_ID' => $articleId, '=ACTIVE' => 'Y'],
			'order' => ['DATE_CREATE' => 'ASC', 'ID' => 'ASC'],
		]);
		$rows = [];
		while ($r = $list->fetch()) {
			$rows[] = $r;
		}
		return $rows;
	}

	public function getById(int $id): ?array
	{
		$row = CommentTable::getByPrimary($id)->fetch();
		return $row ?: null;
	}

	public function add(array $fields): AddResult
	{
		return CommentTable::add($fields);
	}
}
