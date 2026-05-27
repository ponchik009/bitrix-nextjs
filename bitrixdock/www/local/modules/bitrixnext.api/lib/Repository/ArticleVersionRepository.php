<?php

namespace Bitrixnext\Api\Repository;

use Bitrix\Main\ORM\Data\AddResult;
use Bitrixnext\Api\Internals\ArticleVersionTable;

class ArticleVersionRepository
{
	public function getMaxVersion(int $articleId): int
	{
		$row = ArticleVersionTable::getList([
			'select' => ['M' => 'VERSION'],
			'filter' => ['=ARTICLE_ID' => $articleId],
			'order' => ['VERSION' => 'DESC'],
			'limit' => 1,
		])->fetch();
		return $row ? (int)$row['M'] : 0;
	}

	public function listByArticle(int $articleId): array
	{
		$list = ArticleVersionTable::getList([
			'filter' => ['=ARTICLE_ID' => $articleId],
			'order' => ['VERSION' => 'DESC'],
		]);
		$rows = [];
		while ($r = $list->fetch()) {
			$rows[] = $r;
		}
		return $rows;
	}

	public function getByArticleAndVersion(int $articleId, int $version): ?array
	{
		$row = ArticleVersionTable::getList([
			'filter' => ['=ARTICLE_ID' => $articleId, '=VERSION' => $version],
			'limit' => 1,
		])->fetch();
		return $row ?: null;
	}

	public function add(array $fields): AddResult
	{
		return ArticleVersionTable::add($fields);
	}
}
