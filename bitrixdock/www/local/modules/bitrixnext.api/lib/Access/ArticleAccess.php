<?php

namespace Bitrixnext\Api\Access;

use Bitrixnext\Api\Enum\ArticleStatus;
use Bitrixnext\Api\Enum\GroupRole;
use Bitrixnext\Api\Repository\GroupMemberRepository;

final class ArticleAccess
{
	public function __construct(
		private GroupMemberRepository $members,
	) {
	}

	public function canView(?int $viewerId, array $article): bool
	{
		$viewerId = $viewerId ?? 0;
		if (($article['DELETED'] ?? 'N') === 'Y') {
			return false;
		}
		$groupId = $this->groupId($article);
		if ($groupId > 0) {
			return $this->members->hasMinRole($viewerId, $groupId, GroupRole::READER);
		}
		$status = (int)$article['STATUS'];
		if ($status === ArticleStatus::ARCHIVED) {
			return (int)$article['AUTHOR_ID'] === $viewerId;
		}
		if ($status === ArticleStatus::DRAFT || $status === ArticleStatus::SCHEDULED) {
			return (int)$article['AUTHOR_ID'] === $viewerId;
		}
		if ($status === ArticleStatus::PUBLISHED) {
			$pubAt = $article['PUBLISH_AT'] ?? null;
			if ($pubAt instanceof \Bitrix\Main\Type\DateTime) {
				if ($pubAt->getTimestamp() > time()) {
					return (int)$article['AUTHOR_ID'] === $viewerId;
				}
			}
			return true;
		}
		return false;
	}

	public function canEdit(?int $viewerId, array $article): bool
	{
		$viewerId = $viewerId ?? 0;
		if (($article['DELETED'] ?? 'N') === 'Y') {
			return false;
		}
		$groupId = $this->groupId($article);
		if ($groupId > 0) {
			return $this->members->hasMinRole($viewerId, $groupId, GroupRole::EDITOR);
		}
		return (int)$article['AUTHOR_ID'] === $viewerId;
	}

	public function canMoveToGroup(?int $viewerId, array $article): bool
	{
		$viewerId = $viewerId ?? 0;
		if (($article['DELETED'] ?? 'N') === 'Y') {
			return false;
		}
		if ($this->groupId($article) > 0) {
			return false;
		}
		return (int)$article['AUTHOR_ID'] === $viewerId;
	}

	private function groupId(array $article): int
	{
		$v = $article['GROUP_ID'] ?? null;
		if ($v === null || $v === '' || $v === false) {
			return 0;
		}
		return (int)$v;
	}
}
