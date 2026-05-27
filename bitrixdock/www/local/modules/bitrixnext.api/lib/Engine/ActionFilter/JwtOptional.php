<?php

namespace Bitrixnext\Api\Engine\ActionFilter;

use Bitrix\Main\Context;
use Bitrix\Main\Engine\ActionFilter\Base;
use Bitrix\Main\Error;
use Bitrix\Main\Event;
use Bitrix\Main\EventResult;
use Bitrix\Main\SystemException;
use Bitrixnext\Api\Auth\ApiUserContext;
use Bitrixnext\Api\Auth\JwtService;

/**
 * Если передан Bearer — валидирует access JWT; без заголовка — гость.
 */
final class JwtOptional extends Base
{
	public const ERROR_INVALID_TOKEN = 'jwt_invalid';

	public function onBeforeAction(Event $event): ?EventResult
	{
		$request = $this->getAction()->getController()->getRequest();
		$token = JwtAuthentication::extractBearerToken(
			$request->getHeader('Authorization') ?? $request->getHeader('authorization')
		);
		if ($token === null) {
			ApiUserContext::reset();
			return null;
		}
		try {
			$payload = (new JwtService())->decode($token, JwtService::TYPE_ACCESS);
			ApiUserContext::setUserId($payload['sub']);
			global $USER;
			if ($USER instanceof \CUser && (int)$USER->GetID() !== $payload['sub']) {
				$USER->Authorize($payload['sub'], false, false);
			}
		} catch (SystemException $e) {
			Context::getCurrent()->getResponse()->setStatus(401);
			$this->addError(new Error('Invalid token', self::ERROR_INVALID_TOKEN));
			return new EventResult(EventResult::ERROR, null, null, $this);
		}
		return null;
	}
}
