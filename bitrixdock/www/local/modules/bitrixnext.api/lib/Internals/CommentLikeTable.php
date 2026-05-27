<?php

namespace Bitrixnext\Api\Internals;

use Bitrix\Main\ORM\Data\DataManager;
use Bitrix\Main\ORM\Fields;

class CommentLikeTable extends DataManager
{
	public static function getTableName(): string
	{
		return 'b_bitrixnext_comment_like';
	}

	public static function getMap(): array
	{
		return [
			(new Fields\IntegerField('COMMENT_ID'))->configurePrimary(),
			(new Fields\IntegerField('USER_ID'))->configurePrimary(),
			(new Fields\DatetimeField('DATE_CREATE'))->configureRequired(),
		];
	}
}
