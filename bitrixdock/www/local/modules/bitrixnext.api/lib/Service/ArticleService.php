<?php

namespace Bitrixnext\Api\Service;

use Bitrix\Main\Application;
use Bitrix\Main\SystemException;
use Bitrix\Main\Type\DateTime;
use Bitrixnext\Api\Access\ArticleAccess;
use Bitrixnext\Api\Enum\ArticleStatus;
use Bitrixnext\Api\Repository\ArticleCategoryRepository;
use Bitrixnext\Api\Repository\ArticleRepository;
use Bitrixnext\Api\Repository\ArticleTagRepository;
use Bitrixnext\Api\Repository\ArticleVersionRepository;
use Bitrixnext\Api\Repository\GroupMemberRepository;

final class ArticleService
{
	public function __construct(
		private ArticleRepository $articles,
		private ArticleVersionRepository $versions,
		private ArticleAccess $access,
		private ArticleCategoryRepository $articleCategories,
		private ArticleTagRepository $articleTags,
		private GroupMemberRepository $members,
	) {
	}

	public static function createDefault(): self
	{
		$members = new GroupMemberRepository();
		return new self(
			new ArticleRepository(),
			new ArticleVersionRepository(),
			new ArticleAccess($members),
			new ArticleCategoryRepository(),
			new ArticleTagRepository(),
			$members,
		);
	}

	public function listPublishedPublic(int $limit = 20, int $offset = 0): array
	{
		return $this->articles->listPublishedPublic($limit, $offset);
	}

	/**
	 * @param array<string,mixed> $query
	 * @return list<array<string,mixed>>
	 */
	public function listFeed(?int $viewerId, array $query): array
	{
		$limit = min(50, max(1, (int)($query['limit'] ?? 20)));
		$page = max(1, (int)($query['page'] ?? 1));
		$offset = ($page - 1) * $limit;
		$scope = (string)($query['scope'] ?? 'all');
		$groupFilter = (int)($query['group_id'] ?? 0);
		$categoryId = (int)($query['category'] ?? $query['category_id'] ?? 0);
		$tagId = (int)($query['tag'] ?? $query['tag_id'] ?? 0);

		if ($viewerId === null || $viewerId <= 0) {
			$scope = 'public';
		}

		$allowedIds = null;
		if ($categoryId > 0) {
			$allowedIds = $this->articleCategories->getArticleIdsForCategory($categoryId);
		}
		if ($tagId > 0) {
			$tagIds = $this->articleTags->getArticleIdsForTag($tagId);
			$allowedIds = $allowedIds === null ? $tagIds : array_values(array_intersect($allowedIds, $tagIds));
		}
		if ($allowedIds !== null && $allowedIds === []) {
			return [];
		}

		$pool = $this->articles->listPublishedRaw(300, 0);
		$matched = [];
		foreach ($pool as $row) {
			$articleId = (int)$row['ID'];
			if ($allowedIds !== null && !in_array($articleId, $allowedIds, true)) {
				continue;
			}
			$articleGroupId = (int)($row['GROUP_ID'] ?? 0);
			if ($scope === 'public' && $articleGroupId > 0) {
				continue;
			}
			if ($scope === 'group' && $articleGroupId <= 0) {
				continue;
			}
			if ($groupFilter > 0 && $articleGroupId !== $groupFilter) {
				continue;
			}
			if (!$this->access->canView($viewerId, $row)) {
				continue;
			}
			$matched[] = $row;
		}

		return array_slice($matched, $offset, $limit);
	}

	/**
	 * @return list<array<string,mixed>>
	 */
	public function listByGroup(int $viewerId, int $groupId, int $limit = 50): array
	{
		if ($viewerId <= 0) {
			throw new SystemException('AUTH_REQUIRED');
		}
		if (!$this->members->findMembership($viewerId, $groupId)) {
			throw new SystemException('FORBIDDEN');
		}
		$rows = $this->articles->listPublishedByGroup($groupId, $limit, 0);
		$out = [];
		foreach ($rows as $row) {
			if ($this->access->canView($viewerId, $row)) {
				$out[] = $row;
			}
		}
		return $out;
	}

	/**
	 * @return list<array<string,mixed>>
	 */
	public function listMine(int $userId, int $limit = 50, int $offset = 0): array
	{
		if ($userId <= 0) {
			throw new SystemException('AUTH_REQUIRED');
		}
		return $this->articles->listByAuthor($userId, $limit, $offset);
	}

	public function getOneForViewer(int $id, ?int $viewerId): ?array
	{
		$row = $this->articles->getById($id);
		if (!$row) {
			return null;
		}
		if (!$this->access->canView($viewerId, $row)) {
			return null;
		}
		return $row;
	}

	public function getOneBySlugForViewer(string $slug, ?int $viewerId): ?array
	{
		$row = $this->articles->getBySlug($slug);
		if (!$row) {
			return null;
		}
		if (!$this->access->canView($viewerId, $row)) {
			return null;
		}
		return $row;
	}

	public function create(int $authorId, array $input): int
	{
		if ($authorId <= 0) {
			throw new SystemException('AUTH_REQUIRED');
		}
		$title = trim((string)($input['title'] ?? ''));
		$slug = trim((string)($input['slug'] ?? ''));
		if ($title === '' || $slug === '') {
			throw new SystemException('TITLE_SLUG_REQUIRED');
		}
		if ($this->articles->getBySlug($slug)) {
			throw new SystemException('SLUG_EXISTS');
		}
		$contentJson = $this->normalizeContentJson($input['content'] ?? $input['content_json'] ?? '');
		$status = $this->parseStatus($input['status'] ?? 'draft');
		$publishAt = $this->parseDateTime($input['publish_at'] ?? null);
		$now = new DateTime();
		$groupId = (int)($input['group_id'] ?? 0);
		if ($groupId > 0 && !$this->members->hasMinRole($authorId, $groupId, \Bitrixnext\Api\Enum\GroupRole::EDITOR)) {
			throw new SystemException('NOT_GROUP_EDITOR');
		}
		$connection = Application::getConnection();
		$connection->startTransaction();
		try {
			$fields = [
				'AUTHOR_ID' => $authorId,
				'GROUP_ID' => $groupId > 0 ? $groupId : null,
				'STATUS' => $status,
				'TITLE' => $title,
				'SLUG' => $slug,
				'CONTENT_JSON' => $contentJson,
				'EXCERPT' => isset($input['excerpt']) ? (string)$input['excerpt'] : null,
				'PUBLISH_AT' => $publishAt,
				'PUBLISHED_AT' => $status === ArticleStatus::PUBLISHED ? $now : null,
				'DATE_CREATE' => $now,
				'DATE_UPDATE' => $now,
				'UPDATED_BY' => $authorId,
				'DELETED' => 'N',
			];
			$res = $this->articles->add($fields);
			if (!$res->isSuccess()) {
				throw new SystemException(implode('; ', $res->getErrorMessages()));
			}
			$id = (int)$res->getId();
			$v = $this->versions->add([
				'ARTICLE_ID' => $id,
				'VERSION' => 1,
				'TITLE' => $title,
				'CONTENT_JSON' => $contentJson,
				'CREATED_BY' => $authorId,
				'DATE_CREATE' => $now,
			]);
			if (!$v->isSuccess()) {
				throw new SystemException(implode('; ', $v->getErrorMessages()));
			}
			$this->syncTaxonomy($id, $input);
			$connection->commitTransaction();
			return $id;
		} catch (\Throwable $e) {
			$connection->rollbackTransaction();
			throw $e;
		}
	}

	public function update(int $articleId, int $actorId, array $input): void
	{
		$row = $this->articles->getById($articleId);
		if (!$row) {
			throw new SystemException('ARTICLE_NOT_FOUND');
		}
		if (!$this->access->canEdit($actorId, $row)) {
			throw new SystemException('FORBIDDEN');
		}
		$connection = Application::getConnection();
		$connection->startTransaction();
		try {
			$nextVer = $this->versions->getMaxVersion($articleId) + 1;
			$verRes = $this->versions->add([
				'ARTICLE_ID' => $articleId,
				'VERSION' => $nextVer,
				'TITLE' => (string)$row['TITLE'],
				'CONTENT_JSON' => (string)$row['CONTENT_JSON'],
				'CREATED_BY' => $actorId,
				'DATE_CREATE' => new DateTime(),
			]);
			if (!$verRes->isSuccess()) {
				throw new SystemException(implode('; ', $verRes->getErrorMessages()));
			}
			$update = [
				'DATE_UPDATE' => new DateTime(),
				'UPDATED_BY' => $actorId,
			];
			if (array_key_exists('title', $input)) {
				$update['TITLE'] = trim((string)$input['title']);
			}
			if (array_key_exists('slug', $input)) {
				$newSlug = trim((string)$input['slug']);
				$existing = $this->articles->getBySlug($newSlug);
				if ($existing && (int)$existing['ID'] !== $articleId) {
					throw new SystemException('SLUG_EXISTS');
				}
				$update['SLUG'] = $newSlug;
			}
			if (array_key_exists('content', $input) || array_key_exists('content_json', $input)) {
				$update['CONTENT_JSON'] = $this->normalizeContentJson($input['content'] ?? $input['content_json'] ?? '');
			}
			if (array_key_exists('excerpt', $input)) {
				$update['EXCERPT'] = (string)$input['excerpt'];
			}
			if (array_key_exists('status', $input)) {
				$st = $this->parseStatus($input['status']);
				$update['STATUS'] = $st;
				if ($st === ArticleStatus::PUBLISHED) {
					if (empty($row['PUBLISHED_AT'])) {
						$update['PUBLISHED_AT'] = new DateTime();
					}
					$pubAt = $row['PUBLISH_AT'] ?? null;
					$pubAtTs = $pubAt instanceof DateTime ? $pubAt->getTimestamp() : 0;
					if ($pubAt === null || $pubAtTs > time()) {
						$update['PUBLISH_AT'] = new DateTime();
					}
				}
			}
			if (array_key_exists('publish_at', $input)) {
				$update['PUBLISH_AT'] = $this->parseDateTime($input['publish_at']);
			}
			$up = $this->articles->update($articleId, $update);
			if (!$up->isSuccess()) {
				throw new SystemException(implode('; ', $up->getErrorMessages()));
			}
			$this->syncTaxonomy($articleId, $input);
			$connection->commitTransaction();
		} catch (\Throwable $e) {
			$connection->rollbackTransaction();
			throw $e;
		}
	}

	public function softDelete(int $articleId, int $actorId): void
	{
		$row = $this->articles->getById($articleId);
		if (!$row) {
			throw new SystemException('ARTICLE_NOT_FOUND');
		}
		if (!$this->access->canEdit($actorId, $row)) {
			throw new SystemException('FORBIDDEN');
		}
		$res = $this->articles->update($articleId, [
			'DELETED' => 'Y',
			'DATE_UPDATE' => new DateTime(),
			'UPDATED_BY' => $actorId,
		]);
		if (!$res->isSuccess()) {
			throw new SystemException(implode('; ', $res->getErrorMessages()));
		}
	}

	public function moveToGroup(int $articleId, int $actorId, int $groupId): void
	{
		$row = $this->articles->getById($articleId);
		if (!$row) {
			throw new SystemException('ARTICLE_NOT_FOUND');
		}
		if (!$this->access->canMoveToGroup($actorId, $row)) {
			throw new SystemException('FORBIDDEN_MOVE');
		}
		if (!$this->members->hasMinRole($actorId, $groupId, \Bitrixnext\Api\Enum\GroupRole::EDITOR)) {
			throw new SystemException('NOT_GROUP_EDITOR');
		}
		$res = $this->articles->update($articleId, [
			'GROUP_ID' => $groupId,
			'DATE_UPDATE' => new DateTime(),
			'UPDATED_BY' => $actorId,
		]);
		if (!$res->isSuccess()) {
			throw new SystemException(implode('; ', $res->getErrorMessages()));
		}
	}

	public function listVersionsForViewer(int $articleId, ?int $viewerId): array
	{
		$row = $this->articles->getById($articleId);
		if (!$row || !$this->access->canView($viewerId, $row)) {
			throw new SystemException('ARTICLE_NOT_FOUND');
		}
		return $this->versions->listByArticle($articleId);
	}

	public function getVersionForViewer(int $articleId, int $version, ?int $viewerId): ?array
	{
		$row = $this->articles->getById($articleId);
		if (!$row || !$this->access->canView($viewerId, $row)) {
			return null;
		}
		return $this->versions->getByArticleAndVersion($articleId, $version);
	}

	private function syncTaxonomy(int $articleId, array $input): void
	{
		if (array_key_exists('category_ids', $input) && is_array($input['category_ids'])) {
			$this->articleCategories->setForArticle($articleId, $input['category_ids']);
		}
		if (array_key_exists('tag_ids', $input) && is_array($input['tag_ids'])) {
			$this->articleTags->setForArticle($articleId, $input['tag_ids']);
		}
	}

	private function normalizeContentJson(mixed $content): string
	{
		if (is_array($content)) {
			try {
				return (string)json_encode($content, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
			} catch (\JsonException $e) {
				throw new SystemException('BAD_CONTENT_JSON');
			}
		}
		return (string)$content;
	}

	private function parseStatus(mixed $label): int
	{
		if (is_int($label)) {
			if ($label >= ArticleStatus::DRAFT && $label <= ArticleStatus::ARCHIVED) {
				return $label;
			}
			throw new SystemException('BAD_STATUS');
		}
		$v = ArticleStatus::fromLabel((string)$label);
		if ($v === null) {
			throw new SystemException('BAD_STATUS');
		}
		return $v;
	}

	private function parseDateTime(mixed $v): ?DateTime
	{
		if ($v === null || $v === '') {
			return null;
		}
		if ($v instanceof DateTime) {
			return $v;
		}
		try {
			return DateTime::createFromPhp(new \DateTime((string)$v));
		} catch (\Throwable $e) {
			return null;
		}
	}
}
