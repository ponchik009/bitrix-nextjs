<?php

namespace Bitrixnext\Api\Controller;

use Bitrix\Main\Context;
use Bitrix\Main\Engine\Controller;
use Bitrix\Main\Engine\CurrentUser;
use Bitrix\Main\SystemException;
use Bitrix\Main\Web\Json;
use Bitrixnext\Api\Auth\ApiUserContext;

abstract class JsonApiController extends Controller
{
	protected function setHttpStatus(int $status): void
	{
		Context::getCurrent()->getResponse()->setStatus($status);
	}

	protected function viewerId(): int
	{
		$fromJwt = ApiUserContext::getUserId();
		if ($fromJwt > 0) {
			return $fromJwt;
		}
		return (int)CurrentUser::get()->getId();
	}

	/**
	 * @return array<string,mixed>
	 */
	protected function decodeJsonBody(): array
	{
		$raw = (string)$this->getRequest()->getInput();
		if ($raw === '') {
			return [];
		}
		try {
			/** @var array<string,mixed> $data */
			$data = Json::decode($raw);
			return is_array($data) ? $data : [];
		} catch (\Throwable $e) {
			return [];
		}
	}

	protected function handleServiceException(SystemException $e): array
	{
		$code = $e->getMessage();
		$status = 400;
		if ($code === 'AUTH_REQUIRED') {
			$status = 401;
		} elseif (strpos($code, 'FORBIDDEN') === 0 || $code === 'NOT_GROUP_EDITOR') {
			$status = 403;
		} elseif (
			$code === 'ARTICLE_NOT_FOUND'
			|| $code === 'COMMENT_NOT_FOUND'
			|| $code === 'INVITE_NOT_FOUND'
		) {
			$status = 404;
		}
		$this->setHttpStatus($status);
		return ['ok' => false, 'error' => $code];
	}
}
