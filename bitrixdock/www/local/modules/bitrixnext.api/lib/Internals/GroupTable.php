<?php

namespace Bitrixnext\Api\Internals;

use Bitrix\Main\ORM\Data\DataManager;
use Bitrix\Main\ORM\Fields;

class GroupTable extends DataManager
{
	public static function getTableName(): string
	{
		return 'b_bitrixnext_group';
	}

	public static function getMap(): array
	{
		return [
			(new Fields\IntegerField('ID'))->configurePrimary()->configureAutocomplete(),
			(new Fields\StringField('NAME'))->configureRequired()->configureSize(255),
			(new Fields\StringField('CODE'))->configureRequired()->configureSize(64),
			(new Fields\TextField('DESCRIPTION'))->configureNullable(),
			(new Fields\IntegerField('CREATED_BY'))->configureRequired(),
			(new Fields\DatetimeField('DATE_CREATE'))->configureRequired(),
			(new Fields\StringField('ACTIVE'))->configureRequired()->configureSize(1)->configureDefaultValue('Y'),
		];
	}
}
