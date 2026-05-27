<?php

namespace Bitrixnext\Api\Enum;

final class ArticleStatus
{
	public const DRAFT = 1;
	public const SCHEDULED = 2;
	public const PUBLISHED = 3;
	public const ARCHIVED = 4;

	public static function labels(): array
	{
		return [
			self::DRAFT => 'draft',
			self::SCHEDULED => 'scheduled',
			self::PUBLISHED => 'published',
			self::ARCHIVED => 'archived',
		];
	}

	public static function fromLabel(string $label): ?int
	{
		$map = array_flip(self::labels());
		return $map[$label] ?? null;
	}
}
