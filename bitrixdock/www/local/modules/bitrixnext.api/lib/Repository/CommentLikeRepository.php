<?php

namespace Bitrixnext\Api\Repository;

use Bitrix\Main\ORM\Data\AddResult;
use Bitrix\Main\ORM\Data\DeleteResult;
use Bitrixnext\Api\Internals\CommentLikeTable;

class CommentLikeRepository
{
	public function countForComment(int $commentId): int
	{
		return (int)CommentLikeTable::getCount(['=COMMENT_ID' => $commentId]);
	}

	public function has(int $commentId, int $userId): bool
	{
		$row = CommentLikeTable::getByPrimary(['COMMENT_ID' => $commentId, 'USER_ID' => $userId])->fetch();
		return (bool)$row;
	}

	public function add(int $commentId, int $userId, \Bitrix\Main\Type\DateTime $dt): AddResult
	{
		return CommentLikeTable::add([
			'COMMENT_ID' => $commentId,
			'USER_ID' => $userId,
			'DATE_CREATE' => $dt,
		]);
	}

	public function remove(int $commentId, int $userId): DeleteResult
	{
		return CommentLikeTable::delete(['COMMENT_ID' => $commentId, 'USER_ID' => $userId]);
	}
}
