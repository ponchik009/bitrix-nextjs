<?php

use Bitrix\Main\Loader;

if (!Loader::includeModule('main')) {
	return false;
}

Loader::registerNamespace('Bitrixnext\Api', __DIR__ . '/lib');

return true;
