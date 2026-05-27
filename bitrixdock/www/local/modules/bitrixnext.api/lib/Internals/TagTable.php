<?php

namespace Bitrixnext\Api\Internals;

use Bitrix\Main\ORM\Data\DataManager;
use Bitrix\Main\ORM\Fields;

class TagTable extends DataManager
{
	public static function getTableName(): string
	{
		return 'b_bitrixnext_tag';
	}

	public static function getMap(): array
	{
		return [
			(new Fields\IntegerField('ID'))->configurePrimary()->configureAutocomplete(),
			(new Fields\StringField('NAME'))->configureRequired()->configureSize(128),
			(new Fields\StringField('CODE'))->configureRequired()->configureSize(128),
		];
	}
}
