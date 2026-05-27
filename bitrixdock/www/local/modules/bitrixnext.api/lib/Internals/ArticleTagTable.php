<?php

namespace Bitrixnext\Api\Internals;

use Bitrix\Main\ORM\Data\DataManager;
use Bitrix\Main\ORM\Fields;

class ArticleTagTable extends DataManager
{
	public static function getTableName(): string
	{
		return 'b_bitrixnext_article_tag';
	}

	public static function getMap(): array
	{
		return [
			(new Fields\IntegerField('ARTICLE_ID'))->configurePrimary(),
			(new Fields\IntegerField('TAG_ID'))->configurePrimary(),
		];
	}
}
