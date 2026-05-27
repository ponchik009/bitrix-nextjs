<?php

namespace Bitrixnext\Api\Internals;

use Bitrix\Main\ORM\Data\DataManager;
use Bitrix\Main\ORM\Fields;

class GroupInviteTable extends DataManager
{
	public static function getTableName(): string
	{
		return 'b_bitrixnext_group_invite';
	}

	public static function getMap(): array
	{
		return [
			(new Fields\IntegerField('ID'))->configurePrimary()->configureAutocomplete(),
			(new Fields\IntegerField('GROUP_ID'))->configureRequired(),
			(new Fields\StringField('TOKEN_HASH'))->configureRequired()->configureSize(64),
			(new Fields\IntegerField('ROLE'))->configureRequired(),
			(new Fields\IntegerField('CREATED_BY'))->configureRequired(),
			(new Fields\DatetimeField('DATE_CREATE'))->configureRequired(),
			(new Fields\DatetimeField('EXPIRES_AT'))->configureRequired(),
			(new Fields\DatetimeField('USED_AT'))->configureNullable(),
			(new Fields\IntegerField('USED_BY_USER_ID'))->configureNullable(),
		];
	}
}
