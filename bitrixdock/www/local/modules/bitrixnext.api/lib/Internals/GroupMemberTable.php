<?php

namespace Bitrixnext\Api\Internals;

use Bitrix\Main\ORM\Data\DataManager;
use Bitrix\Main\ORM\Fields;

class GroupMemberTable extends DataManager
{
	public static function getTableName(): string
	{
		return 'b_bitrixnext_group_member';
	}

	public static function getMap(): array
	{
		return [
			(new Fields\IntegerField('ID'))->configurePrimary()->configureAutocomplete(),
			(new Fields\IntegerField('GROUP_ID'))->configureRequired(),
			(new Fields\IntegerField('USER_ID'))->configureRequired(),
			(new Fields\IntegerField('ROLE'))->configureRequired()->configureDefaultValue(1),
			(new Fields\DatetimeField('DATE_JOIN'))->configureRequired(),
		];
	}
}
