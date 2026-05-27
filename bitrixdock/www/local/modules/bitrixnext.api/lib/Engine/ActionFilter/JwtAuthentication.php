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
 * Требует валидный Bearer access JWT.
 */
final class JwtAuthentication extends Base
{
	public const ERROR_UNAUTHORIZED = 'jwt_unauthorized';

	public function onBeforeAction(Event $event): ?EventResult
	{
		$token = self::extractBearerToken(
			$this->getAction()->getController()->getRequest()->getHeader('Authorization')
			?? $this->getAction()->getController()->getRequest()->getHeader('authorization')
		);
		if ($token === null) {
			return $this->fail();
		}
		try {
			$payload = (new JwtService())->decode($token, JwtService::TYPE_ACCESS);
			ApiUserContext::setUserId($payload['sub']);
			self::authorizeBitrixUser($payload['sub']);
		} catch (SystemException $e) {
			return $this->fail();
		}
		return null;
	}

	public static function extractBearerToken(?string $header): ?string
	{
		if ($header === null || $header === '') {
			return null;
		}
		if (preg_match('/^\s*Bearer\s+(\S+)\s*$/i', $header, $m)) {
			return $m[1];
		}
		return null;
	}

	private function fail(): EventResult
	{
		Context::getCurrent()->getResponse()->setStatus(401);
		$this->addError(new Error('Unauthorized', self::ERROR_UNAUTHORIZED));
		return new EventResult(EventResult::ERROR, null, null, $this);
	}

	private static function authorizeBitrixUser(int $userId): void
	{
		global $USER;
		if ($USER instanceof \CUser && (int)$USER->GetID() !== $userId) {
			$USER->Authorize($userId, false, false);
		}
	}
}
