<?php

namespace Bitrixnext\Api\Controller;

use Bitrix\Main\Engine\ActionFilter;
use Bitrix\Main\Engine\Controller;

/**
 * Пример публичного эндпоинта без сессии Bitrix (только GET).
 * Для защищённых методов добавьте свои prefilters (Authentication, токен и т.д.).
 */
class Status extends Controller
{
	public function configureActions()
	{
		return [
			'view' => [
				'prefilters' => [
					new ActionFilter\HttpMethod(
						[
							ActionFilter\HttpMethod::METHOD_GET,
							ActionFilter\HttpMethod::METHOD_OPTIONS,
						]
					),
				],
			],
		];
	}

	public function viewAction(): array
	{
		return [
			'ok' => true,
			'module' => 'bitrixnext.api',
		];
	}
}
