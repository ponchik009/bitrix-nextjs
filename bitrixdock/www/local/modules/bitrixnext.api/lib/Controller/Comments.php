<?php

namespace Bitrixnext\Api\Controller;

use Bitrix\Main\Engine\ActionFilter;
use Bitrix\Main\Type\DateTime;
use Bitrixnext\Api\Repository\CommentLikeRepository;
use Bitrixnext\Api\Service\CommentService;
use Bitrixnext\Api\Support\UserPresenter;

final class Comments extends JsonApiController
{
	use ApiActionTrait;

	public function configureActions()
	{
		$read = [
			ActionFilter\HttpMethod::METHOD_GET,
			ActionFilter\HttpMethod::METHOD_OPTIONS,
		];
		$write = [
			ActionFilter\HttpMethod::METHOD_POST,
			ActionFilter\HttpMethod::METHOD_OPTIONS,
		];
		return [
			'index' => ['prefilters' => $this->prefiltersPublicRead($read)],
			'add' => ['prefilters' => $this->prefiltersAuthWrite($write)],
		];
	}

	public function indexAction(int $id): array
	{
		try {
			$items = CommentService::createDefault()->listForArticle($id, $this->viewerId());
			$out = [];
			foreach ($items as $row) {
				$out[] = $this->formatComment($row);
			}
			return ['ok' => true, 'items' => $out];
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}

	/**
	 * @param array<string, mixed> $row
	 * @return array<string, mixed>
	 */
	private function formatComment(array $row): array
	{
		$date = $row['DATE_CREATE'] ?? null;
		$dateStr = $date instanceof DateTime
			? $date->format('c')
			: (string)$date;

		$commentId = (int)$row['ID'];
		$likesRepo = new CommentLikeRepository();
		$viewerId = $this->viewerId();

		return [
			'id' => $commentId,
			'article_id' => (int)$row['ARTICLE_ID'],
			'author_id' => (int)$row['AUTHOR_ID'],
			'parent_id' => (int)($row['PARENT_ID'] ?? 0),
			'message' => (string)$row['MESSAGE'],
			'date_create' => $dateStr,
			'author' => UserPresenter::brief((int)$row['AUTHOR_ID']),
			'likes' => $likesRepo->countForComment($commentId),
			'liked' => $viewerId > 0 && $likesRepo->has($commentId, $viewerId),
		];
	}

	public function addAction(int $id): array
	{
		try {
			$idNew = CommentService::createDefault()->add($id, $this->viewerId(), $this->decodeJsonBody());
			$this->setHttpStatus(201);
			return ['ok' => true, 'id' => $idNew];
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}
}
