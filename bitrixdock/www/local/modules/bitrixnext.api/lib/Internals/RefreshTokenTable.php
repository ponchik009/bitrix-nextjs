<?php

namespace Bitrixnext\Api\Internals;

use Bitrix\Main\ORM\Data\DataManager;
use Bitrix\Main\ORM\Fields\DatetimeField;
use Bitrix\Main\ORM\Fields\IntegerField;
use Bitrix\Main\ORM\Fields\StringField;

class RefreshTokenTable extends DataManager
{
	public static function getTableName(): string
	{
		return 'b_bitrixnext_refresh_token';
	}

	public static function getMap(): array
	{
		return [
			new IntegerField('ID', ['primary' => true, 'autocomplete' => true]),
			new IntegerField('USER_ID', ['required' => true]),
			new StringField('TOKEN_HASH', ['required' => true, 'size' => 64]),
			new DatetimeField('DATE_CREATE', ['required' => true]),
			new DatetimeField('EXPIRES_AT', ['required' => true]),
			new DatetimeField('REVOKED_AT'),
		];
	}
}
