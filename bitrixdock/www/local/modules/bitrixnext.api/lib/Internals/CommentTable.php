<?php

namespace Bitrixnext\Api\Internals;

use Bitrix\Main\ORM\Data\DataManager;
use Bitrix\Main\ORM\Fields;

class CommentTable extends DataManager
{
	public static function getTableName(): string
	{
		return 'b_bitrixnext_comment';
	}

	public static function getMap(): array
	{
		return [
			(new Fields\IntegerField('ID'))->configurePrimary()->configureAutocomplete(),
			(new Fields\IntegerField('ARTICLE_ID'))->configureRequired(),
			(new Fields\IntegerField('AUTHOR_ID'))->configureRequired(),
			(new Fields\IntegerField('PARENT_ID'))->configureRequired()->configureDefaultValue(0),
			(new Fields\TextField('MESSAGE'))->configureRequired(),
			(new Fields\DatetimeField('DATE_CREATE'))->configureRequired(),
			(new Fields\StringField('ACTIVE'))->configureRequired()->configureSize(1)->configureDefaultValue('Y'),
		];
	}
}
