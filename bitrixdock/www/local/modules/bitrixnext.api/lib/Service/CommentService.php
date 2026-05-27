<?php

namespace Bitrixnext\Api\Service;

use Bitrix\Main\SystemException;
use Bitrix\Main\Type\DateTime;
use Bitrixnext\Api\Access\ArticleAccess;
use Bitrixnext\Api\Repository\ArticleRepository;
use Bitrixnext\Api\Repository\CommentRepository;
use Bitrixnext\Api\Repository\GroupMemberRepository;

final class CommentService
{
	public function __construct(
		private ArticleRepository $articles,
		private CommentRepository $comments,
		private ArticleAccess $access,
	) {
	}

	public static function createDefault(): self
	{
		$members = new GroupMemberRepository();
		return new self(
			new ArticleRepository(),
			new CommentRepository(),
			new ArticleAccess($members),
		);
	}

	public function listForArticle(int $articleId, ?int $viewerId): array
	{
		$a = $this->articles->getById($articleId);
		if (!$a || !$this->access->canView($viewerId, $a)) {
			throw new SystemException('ARTICLE_NOT_FOUND');
		}
		return $this->comments->listByArticle($articleId);
	}

	public function add(int $articleId, int $authorId, array $input): int
	{
		if ($authorId <= 0) {
			throw new SystemException('AUTH_REQUIRED');
		}
		$a = $this->articles->getById($articleId);
		if (!$a || !$this->access->canView($authorId, $a)) {
			throw new SystemException('ARTICLE_NOT_FOUND');
		}
		$message = trim((string)($input['message'] ?? ''));
		if ($message === '') {
			throw new SystemException('MESSAGE_REQUIRED');
		}
		$parentId = (int)($input['parent_id'] ?? 0);
		$now = new DateTime();
		$res = $this->comments->add([
			'ARTICLE_ID' => $articleId,
			'AUTHOR_ID' => $authorId,
			'PARENT_ID' => $parentId,
			'MESSAGE' => $message,
			'DATE_CREATE' => $now,
			'ACTIVE' => 'Y',
		]);
		if (!$res->isSuccess()) {
			throw new SystemException(implode('; ', $res->getErrorMessages()));
		}
		return (int)$res->getId();
	}
}
