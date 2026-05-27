<?php

namespace Bitrixnext\Api\Repository;

use Bitrixnext\Api\Internals\ArticleTagTable;

class ArticleTagRepository
{
	public function setForArticle(int $articleId, array $tagIds): void
	{
		$res = ArticleTagTable::getList(['filter' => ['=ARTICLE_ID' => $articleId]]);
		while ($row = $res->fetch()) {
			ArticleTagTable::delete([
				'ARTICLE_ID' => (int)$row['ARTICLE_ID'],
				'TAG_ID' => (int)$row['TAG_ID'],
			]);
		}
		foreach ($tagIds as $tid) {
			$tid = (int)$tid;
			if ($tid > 0) {
				ArticleTagTable::add(['ARTICLE_ID' => $articleId, 'TAG_ID' => $tid]);
			}
		}
	}

	public function getIdsForArticle(int $articleId): array
	{
		$list = ArticleTagTable::getList([
			'filter' => ['=ARTICLE_ID' => $articleId],
			'select' => ['TAG_ID'],
		]);
		$ids = [];
		while ($r = $list->fetch()) {
			$ids[] = (int)$r['TAG_ID'];
		}
		return $ids;
	}

	/**
	 * @return list<int>
	 */
	public function getArticleIdsForTag(int $tagId): array
	{
		if ($tagId <= 0) {
			return [];
		}
		$list = ArticleTagTable::getList([
			'filter' => ['=TAG_ID' => $tagId],
			'select' => ['ARTICLE_ID'],
		]);
		$ids = [];
		while ($r = $list->fetch()) {
			$ids[] = (int)$r['ARTICLE_ID'];
		}
		return $ids;
	}
}
