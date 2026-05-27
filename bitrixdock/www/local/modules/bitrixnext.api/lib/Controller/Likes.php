<?php

namespace Bitrixnext\Api\Controller;

use Bitrix\Main\Engine\ActionFilter;
use Bitrixnext\Api\Service\LikeService;

final class Likes extends JsonApiController
{
	use ApiActionTrait;

	public function configureActions()
	{
		$methods = [
			ActionFilter\HttpMethod::METHOD_POST,
			ActionFilter\HttpMethod::METHOD_OPTIONS,
		];
		return [
			'setArticle' => ['prefilters' => $this->prefiltersAuthWrite($methods)],
			'setComment' => ['prefilters' => $this->prefiltersAuthWrite($methods)],
		];
	}

	public function setArticleAction(int $id): array
	{
		try {
			$body = $this->decodeJsonBody();
			$on = (bool)($body['liked'] ?? $body['on'] ?? true);
			$data = LikeService::createDefault()->setArticleLike($id, $this->viewerId(), $on);
			return ['ok' => true] + $data;
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}

	public function setCommentAction(int $commentId): array
	{
		try {
			$body = $this->decodeJsonBody();
			$on = (bool)($body['liked'] ?? $body['on'] ?? true);
			$data = LikeService::createDefault()->setCommentLike($commentId, $this->viewerId(), $on);
			return ['ok' => true] + $data;
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}
}
