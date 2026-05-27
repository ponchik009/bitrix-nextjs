<?php

namespace Bitrixnext\Api\Repository;

use Bitrix\Main\ORM\Data\AddResult;
use Bitrix\Main\ORM\Data\DeleteResult;
use Bitrixnext\Api\Internals\ArticleLikeTable;

class ArticleLikeRepository
{
	public function countForArticle(int $articleId): int
	{
		return (int)ArticleLikeTable::getCount(['=ARTICLE_ID' => $articleId]);
	}

	public function has(int $articleId, int $userId): bool
	{
		$row = ArticleLikeTable::getByPrimary(['ARTICLE_ID' => $articleId, 'USER_ID' => $userId])->fetch();
		return (bool)$row;
	}

	public function add(int $articleId, int $userId, \Bitrix\Main\Type\DateTime $dt): AddResult
	{
		return ArticleLikeTable::add([
			'ARTICLE_ID' => $articleId,
			'USER_ID' => $userId,
			'DATE_CREATE' => $dt,
		]);
	}

	public function remove(int $articleId, int $userId): DeleteResult
	{
		return ArticleLikeTable::delete(['ARTICLE_ID' => $articleId, 'USER_ID' => $userId]);
	}
}
