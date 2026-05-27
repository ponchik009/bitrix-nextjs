<?php

namespace Bitrixnext\Api\Service;

use Bitrix\Main\SystemException;
use Bitrix\Main\Type\DateTime;
use Bitrixnext\Api\Access\ArticleAccess;
use Bitrixnext\Api\Repository\ArticleLikeRepository;
use Bitrixnext\Api\Repository\ArticleRepository;
use Bitrixnext\Api\Repository\CommentLikeRepository;
use Bitrixnext\Api\Repository\CommentRepository;
use Bitrixnext\Api\Repository\GroupMemberRepository;

final class LikeService
{
	public function __construct(
		private ArticleRepository $articles,
		private CommentRepository $comments,
		private ArticleLikeRepository $articleLikes,
		private CommentLikeRepository $commentLikes,
		private ArticleAccess $access,
	) {
	}

	public static function createDefault(): self
	{
		$members = new GroupMemberRepository();
		return new self(
			new ArticleRepository(),
			new CommentRepository(),
			new ArticleLikeRepository(),
			new CommentLikeRepository(),
			new ArticleAccess($members),
		);
	}

	public function setArticleLike(int $articleId, int $userId, bool $on): array
	{
		if ($userId <= 0) {
			throw new SystemException('AUTH_REQUIRED');
		}
		$a = $this->articles->getById($articleId);
		if (!$a || !$this->access->canView($userId, $a)) {
			throw new SystemException('ARTICLE_NOT_FOUND');
		}
		$now = new DateTime();
		if ($on) {
			if (!$this->articleLikes->has($articleId, $userId)) {
				$r = $this->articleLikes->add($articleId, $userId, $now);
				if (!$r->isSuccess()) {
					throw new SystemException(implode('; ', $r->getErrorMessages()));
				}
			}
		} else {
			$this->articleLikes->remove($articleId, $userId);
		}
		return ['likes' => $this->articleLikes->countForArticle($articleId), 'liked' => $this->articleLikes->has($articleId, $userId)];
	}

	public function setCommentLike(int $commentId, int $userId, bool $on): array
	{
		if ($userId <= 0) {
			throw new SystemException('AUTH_REQUIRED');
		}
		$c = $this->comments->getById($commentId);
		if (!$c) {
			throw new SystemException('COMMENT_NOT_FOUND');
		}
		$a = $this->articles->getById((int)$c['ARTICLE_ID']);
		if (!$a || !$this->access->canView($userId, $a)) {
			throw new SystemException('COMMENT_NOT_FOUND');
		}
		$now = new DateTime();
		if ($on) {
			if (!$this->commentLikes->has($commentId, $userId)) {
				$r = $this->commentLikes->add($commentId, $userId, $now);
				if (!$r->isSuccess()) {
					throw new SystemException(implode('; ', $r->getErrorMessages()));
				}
			}
		} else {
			$this->commentLikes->remove($commentId, $userId);
		}
		return ['likes' => $this->commentLikes->countForComment($commentId), 'liked' => $this->commentLikes->has($commentId, $userId)];
	}
}
