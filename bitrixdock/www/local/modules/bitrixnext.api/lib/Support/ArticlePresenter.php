<?php

namespace Bitrixnext\Api\Support;

final class ArticlePresenter
{
	/**
	 * @param array<string,mixed> $row
	 * @param list<int> $categoryIds
	 * @param list<int> $tagIds
	 * @return array<string,mixed>
	 */
	public static function brief(array $row, array $categoryIds = [], array $tagIds = []): array
	{
		$groupId = $row['GROUP_ID'] ?? null;
		return [
			'ID' => (int)$row['ID'],
			'TITLE' => (string)$row['TITLE'],
			'SLUG' => (string)$row['SLUG'],
			'AUTHOR_ID' => (int)$row['AUTHOR_ID'],
			'STATUS' => (int)$row['STATUS'],
			'DATE_CREATE' => self::formatDate($row['DATE_CREATE'] ?? ''),
			'DATE_UPDATE' => self::formatDate($row['DATE_UPDATE'] ?? ''),
			'EXCERPT' => $row['EXCERPT'] !== null ? (string)$row['EXCERPT'] : null,
			'GROUP_ID' => ($groupId !== null && $groupId !== '' && (int)$groupId > 0) ? (int)$groupId : null,
			'category_ids' => $categoryIds,
			'tag_ids' => $tagIds,
		];
	}

	private static function formatDate(mixed $value): string
	{
		if ($value instanceof \Bitrix\Main\Type\DateTime) {
			return $value->format('c');
		}
		return (string)$value;
	}
}
