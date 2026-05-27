<?php

namespace Bitrixnext\Api\Repository;

use Bitrixnext\Api\Internals\ArticleCategoryTable;

class ArticleCategoryRepository
{
	public function setForArticle(int $articleId, array $categoryIds): void
	{
		$res = ArticleCategoryTable::getList(['filter' => ['=ARTICLE_ID' => $articleId]]);
		while ($row = $res->fetch()) {
			ArticleCategoryTable::delete([
				'ARTICLE_ID' => (int)$row['ARTICLE_ID'],
				'CATEGORY_ID' => (int)$row['CATEGORY_ID'],
			]);
		}
		foreach ($categoryIds as $cid) {
			$cid = (int)$cid;
			if ($cid > 0) {
				ArticleCategoryTable::add(['ARTICLE_ID' => $articleId, 'CATEGORY_ID' => $cid]);
			}
		}
	}

	public function getIdsForArticle(int $articleId): array
	{
		$list = ArticleCategoryTable::getList([
			'filter' => ['=ARTICLE_ID' => $articleId],
			'select' => ['CATEGORY_ID'],
		]);
		$ids = [];
		while ($r = $list->fetch()) {
			$ids[] = (int)$r['CATEGORY_ID'];
		}
		return $ids;
	}

	/**
	 * @return list<int>
	 */
	public function getArticleIdsForCategory(int $categoryId): array
	{
		if ($categoryId <= 0) {
			return [];
		}
		$list = ArticleCategoryTable::getList([
			'filter' => ['=CATEGORY_ID' => $categoryId],
			'select' => ['ARTICLE_ID'],
		]);
		$ids = [];
		while ($r = $list->fetch()) {
			$ids[] = (int)$r['ARTICLE_ID'];
		}
		return $ids;
	}
}
