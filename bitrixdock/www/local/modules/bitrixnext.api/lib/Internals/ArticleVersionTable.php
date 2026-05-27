<?php

namespace Bitrixnext\Api\Internals;

use Bitrix\Main\ORM\Data\DataManager;
use Bitrix\Main\ORM\Fields;

class ArticleVersionTable extends DataManager
{
	public static function getTableName(): string
	{
		return 'b_bitrixnext_article_version';
	}

	public static function getMap(): array
	{
		return [
			(new Fields\IntegerField('ID'))->configurePrimary()->configureAutocomplete(),
			(new Fields\IntegerField('ARTICLE_ID'))->configureRequired(),
			(new Fields\IntegerField('VERSION'))->configureRequired(),
			(new Fields\StringField('TITLE'))->configureRequired()->configureSize(500),
			(new Fields\TextField('CONTENT_JSON'))->configureRequired(),
			(new Fields\IntegerField('CREATED_BY'))->configureRequired(),
			(new Fields\DatetimeField('DATE_CREATE'))->configureRequired(),
		];
	}
}
