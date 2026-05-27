<?php

namespace Bitrixnext\Api\Internals;

use Bitrix\Main\ORM\Data\DataManager;
use Bitrix\Main\ORM\Fields;

class CategoryTable extends DataManager
{
	public static function getTableName(): string
	{
		return 'b_bitrixnext_category';
	}

	public static function getMap(): array
	{
		return [
			(new Fields\IntegerField('ID'))->configurePrimary()->configureAutocomplete(),
			(new Fields\StringField('NAME'))->configureRequired()->configureSize(255),
			(new Fields\StringField('CODE'))->configureRequired()->configureSize(64),
			(new Fields\IntegerField('PARENT_ID'))->configureNullable(),
			(new Fields\IntegerField('SORT'))->configureRequired()->configureDefaultValue(500),
			(new Fields\StringField('ACTIVE'))->configureRequired()->configureSize(1)->configureDefaultValue('Y'),
		];
	}
}
