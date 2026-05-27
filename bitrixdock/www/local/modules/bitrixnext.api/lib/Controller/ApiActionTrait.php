<?php

namespace Bitrixnext\Api\Controller;

use Bitrix\Main\Engine\ActionFilter;
use Bitrixnext\Api\Engine\ActionFilter\JwtAuthentication;
use Bitrixnext\Api\Engine\ActionFilter\JwtOptional;

trait ApiActionTrait
{
	/**
	 * @param list<string> $methods
	 * @return list<object>
	 */
	protected function prefiltersPublicRead(array $methods): array
	{
		return [
			new ActionFilter\HttpMethod($methods),
			new ActionFilter\Csrf(false),
			new JwtOptional(),
		];
	}

	/**
	 * @param list<string> $methods
	 * @return list<object>
	 */
	protected function prefiltersAuthWrite(array $methods): array
	{
		return [
			new ActionFilter\HttpMethod($methods),
			new ActionFilter\Csrf(false),
			new JwtAuthentication(),
		];
	}

	/**
	 * @param list<string> $methods
	 * @return list<object>
	 */
	protected function prefiltersAuthRead(array $methods): array
	{
		return [
			new ActionFilter\HttpMethod($methods),
			new ActionFilter\Csrf(false),
			new JwtAuthentication(),
		];
	}
}
