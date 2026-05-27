<?php

namespace Bitrixnext\Api\Enum;

final class GroupRole
{
	public const READER = 1;
	public const EDITOR = 2;
	public const ADMIN = 3;

	public static function labels(): array
	{
		return [
			self::READER => 'reader',
			self::EDITOR => 'editor',
			self::ADMIN => 'admin',
		];
	}

	public static function fromLabel(string $label): ?int
	{
		$map = array_flip(self::labels());
		return $map[$label] ?? null;
	}

	public static function labelFor(int $role): string
	{
		return self::labels()[$role] ?? 'reader';
	}
}
