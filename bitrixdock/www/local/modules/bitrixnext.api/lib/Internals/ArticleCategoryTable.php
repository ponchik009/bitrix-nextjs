<?php

namespace Bitrixnext\Api\Internals;

use Bitrix\Main\ORM\Data\DataManager;
use Bitrix\Main\ORM\Fields;

class ArticleCategoryTable extends DataManager
{
	public static function getTableName(): string
	{
		return 'b_bitrixnext_article_category';
	}

	public static function getMap(): array
	{
		return [
			(new Fields\IntegerField('ARTICLE_ID'))->configurePrimary(),
			(new Fields\IntegerField('CATEGORY_ID'))->configurePrimary(),
		];
	}
}
