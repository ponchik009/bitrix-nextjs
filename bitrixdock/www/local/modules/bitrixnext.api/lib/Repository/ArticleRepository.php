<?php

namespace Bitrixnext\Api\Repository;

use Bitrix\Main\ORM\Data\AddResult;
use Bitrix\Main\ORM\Data\UpdateResult;
use Bitrixnext\Api\Enum\ArticleStatus;
use Bitrixnext\Api\Internals\ArticleTable;

class ArticleRepository
{
	public function getById(int $id): ?array
	{
		$row = ArticleTable::getByPrimary($id)->fetch();
		return $row ?: null;
	}

	public function getBySlug(string $slug): ?array
	{
		$row = ArticleTable::getList([
			'filter' => ['=SLUG' => $slug, '=DELETED' => 'N'],
			'limit' => 1,
		])->fetch();
		return $row ?: null;
	}

	public function listByAuthor(int $authorId, int $limit = 50, int $offset = 0): array
	{
		$list = ArticleTable::getList([
			'filter' => [
				'=AUTHOR_ID' => $authorId,
				'=DELETED' => 'N',
			],
			'order' => ['DATE_UPDATE' => 'DESC'],
			'limit' => $limit,
			'offset' => $offset,
		]);
		$rows = [];
		while ($r = $list->fetch()) {
			$rows[] = $r;
		}
		return $rows;
	}

	public function listPublishedPublic(int $limit = 20, int $offset = 0): array
	{
		return $this->filterPublishedRows(
			$this->listPublishedRaw(max($limit * 3, $limit), $offset),
			static fn(array $r): bool => empty($r['GROUP_ID']) || (int)$r['GROUP_ID'] <= 0,
			$limit,
		);
	}

	/**
	 * @return list<array<string,mixed>>
	 */
	public function listPublishedRaw(int $limit = 100, int $offset = 0): array
	{
		$list = ArticleTable::getList([
			'filter' => [
				'=DELETED' => 'N',
				'=STATUS' => ArticleStatus::PUBLISHED,
			],
			'order' => ['DATE_CREATE' => 'DESC'],
			'limit' => $limit,
			'offset' => $offset,
		]);
		$rows = [];
		while ($r = $list->fetch()) {
			$rows[] = $r;
		}
		return $rows;
	}

	/**
	 * @return list<array<string,mixed>>
	 */
	public function listPublishedByGroup(int $groupId, int $limit = 50, int $offset = 0): array
	{
		if ($groupId <= 0) {
			return [];
		}
		$list = ArticleTable::getList([
			'filter' => [
				'=DELETED' => 'N',
				'=STATUS' => ArticleStatus::PUBLISHED,
				'=GROUP_ID' => $groupId,
			],
			'order' => ['DATE_CREATE' => 'DESC'],
			'limit' => $limit,
			'offset' => $offset,
		]);
		$rows = [];
		while ($r = $list->fetch()) {
			$rows[] = $r;
		}
		return $this->filterPublishedRows($rows, static fn(array $r): bool => true, $limit);
	}

	/**
	 * @param list<array<string,mixed>> $rows
	 * @param callable(array<string,mixed>): bool $match
	 * @return list<array<string,mixed>>
	 */
	private function filterPublishedRows(array $rows, callable $match, int $limit): array
	{
		$nowTs = time();
		$out = [];
		foreach ($rows as $r) {
			if (!$match($r)) {
				continue;
			}
			$pubAt = $r['PUBLISH_AT'] ?? null;
			if ($pubAt instanceof \Bitrix\Main\Type\DateTime && $pubAt->getTimestamp() > $nowTs) {
				continue;
			}
			$out[] = $r;
			if (count($out) >= $limit) {
				break;
			}
		}
		return $out;
	}

	public function add(array $fields): AddResult
	{
		return ArticleTable::add($fields);
	}

	public function update(int $id, array $fields): UpdateResult
	{
		return ArticleTable::update($id, $fields);
	}
}
