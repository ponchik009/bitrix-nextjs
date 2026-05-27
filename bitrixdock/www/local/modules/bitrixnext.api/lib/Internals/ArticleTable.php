<?php

namespace Bitrixnext\Api\Internals;

use Bitrix\Main\ORM\Data\DataManager;
use Bitrix\Main\ORM\Fields;

class ArticleTable extends DataManager
{
	public static function getTableName(): string
	{
		return 'b_bitrixnext_article';
	}

	public static function getMap(): array
	{
		return [
			(new Fields\IntegerField('ID'))->configurePrimary()->configureAutocomplete(),
			(new Fields\IntegerField('AUTHOR_ID'))->configureRequired(),
			(new Fields\IntegerField('GROUP_ID'))->configureNullable(),
			(new Fields\IntegerField('STATUS'))->configureRequired(),
			(new Fields\StringField('TITLE'))->configureRequired()->configureSize(500),
			(new Fields\StringField('SLUG'))->configureRequired()->configureSize(255),
			(new Fields\TextField('CONTENT_JSON'))->configureRequired(),
			(new Fields\StringField('EXCERPT'))->configureNullable()->configureSize(500),
			(new Fields\DatetimeField('PUBLISH_AT'))->configureNullable(),
			(new Fields\DatetimeField('PUBLISHED_AT'))->configureNullable(),
			(new Fields\DatetimeField('DATE_CREATE'))->configureRequired(),
			(new Fields\DatetimeField('DATE_UPDATE'))->configureRequired(),
			(new Fields\IntegerField('UPDATED_BY'))->configureNullable(),
			(new Fields\StringField('DELETED'))->configureRequired()->configureSize(1)->configureDefaultValue('N'),
		];
	}
}
