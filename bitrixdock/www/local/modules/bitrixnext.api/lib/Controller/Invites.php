<?php

namespace Bitrixnext\Api\Controller;

use Bitrix\Main\Engine\ActionFilter;
use Bitrixnext\Api\Service\GroupService;

final class Invites extends JsonApiController
{
	use ApiActionTrait;

	public function configureActions()
	{
		$write = [
			ActionFilter\HttpMethod::METHOD_POST,
			ActionFilter\HttpMethod::METHOD_OPTIONS,
		];
		return [
			'accept' => ['prefilters' => $this->prefiltersAuthWrite($write)],
		];
	}

	public function acceptAction(): array
	{
		try {
			$body = $this->decodeJsonBody();
			$token = (string)($body['token'] ?? '');
			if ($token === '') {
				$this->setHttpStatus(400);
				return ['ok' => false, 'error' => 'TOKEN_REQUIRED'];
			}
			GroupService::createDefault()->acceptInvite($this->viewerId(), $token);
			return ['ok' => true];
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}
}
