<?php

namespace Bitrixnext\Api\Controller;

use Bitrix\Main\Engine\ActionFilter;
use Bitrixnext\Api\Repository\ArticleCategoryRepository;
use Bitrixnext\Api\Repository\ArticleLikeRepository;
use Bitrixnext\Api\Repository\ArticleTagRepository;
use Bitrixnext\Api\Service\ArticleService;
use Bitrixnext\Api\Support\UserPresenter;
use Bitrixnext\Api\Support\ArticlePresenter;

final class Articles extends JsonApiController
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
			'mine' => ['prefilters' => $this->prefiltersAuthRead($read)],
			'view' => ['prefilters' => $this->prefiltersPublicRead($read)],
			'viewBySlug' => ['prefilters' => $this->prefiltersPublicRead($read)],
			'add' => ['prefilters' => $this->prefiltersAuthWrite($write)],
			'update' => ['prefilters' => $this->prefiltersAuthWrite($write)],
			'remove' => ['prefilters' => $this->prefiltersAuthWrite($write)],
			'versions' => ['prefilters' => $this->prefiltersPublicRead($read)],
			'versionView' => ['prefilters' => $this->prefiltersPublicRead($read)],
			'moveToGroup' => ['prefilters' => $this->prefiltersAuthWrite($write)],
		];
	}

	public function indexAction(): array
	{
		$query = $this->getRequest()->getQueryList()->toArray();
		$svc = ArticleService::createDefault();
		$list = $svc->listFeed($this->viewerId() ?: null, $query);
		$catRepo = new ArticleCategoryRepository();
		$tagRepo = new ArticleTagRepository();
		$items = [];
		foreach ($list as $row) {
			$id = (int)$row['ID'];
			$items[] = ArticlePresenter::brief($row, $catRepo->getIdsForArticle($id), $tagRepo->getIdsForArticle($id));
		}
		return [
			'ok' => true,
			'items' => $items,
		];
	}

	public function mineAction(): array
	{
		try {
			$list = ArticleService::createDefault()->listMine($this->viewerId());
			return [
				'ok' => true,
				'items' => array_map(
					static fn(array $row): array => ArticlePresenter::brief($row),
					$list,
				),
			];
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}

	public function viewAction(int $id): array
	{
		return $this->viewArticleResponse(
			ArticleService::createDefault()->getOneForViewer($id, $this->viewerId()),
			$id
		);
	}

	public function viewBySlugAction(string $slug): array
	{
		$slug = rawurldecode($slug);
		$svc = ArticleService::createDefault();
		$row = $svc->getOneBySlugForViewer($slug, $this->viewerId());
		if (!$row) {
			$this->setHttpStatus(404);
			return ['ok' => false, 'error' => 'ARTICLE_NOT_FOUND'];
		}
		return $this->viewArticleResponse($row, (int)$row['ID']);
	}

	public function addAction(): array
	{
		try {
			$id = ArticleService::createDefault()->create($this->viewerId(), $this->decodeJsonBody());
			$this->setHttpStatus(201);
			return ['ok' => true, 'id' => $id];
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}

	public function updateAction(int $id): array
	{
		try {
			ArticleService::createDefault()->update($id, $this->viewerId(), $this->decodeJsonBody());
			return ['ok' => true];
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}

	public function removeAction(int $id): array
	{
		try {
			ArticleService::createDefault()->softDelete($id, $this->viewerId());
			return ['ok' => true];
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}

	public function versionsAction(int $id): array
	{
		try {
			$rows = ArticleService::createDefault()->listVersionsForViewer($id, $this->viewerId());
			$out = [];
			foreach ($rows as $r) {
				$out[] = [
					'ID' => $r['ID'],
					'ARTICLE_ID' => $r['ARTICLE_ID'],
					'VERSION' => $r['VERSION'],
					'TITLE' => $r['TITLE'],
					'DATE_CREATE' => $r['DATE_CREATE'],
					'CREATED_BY' => $r['CREATED_BY'],
				];
			}
			return ['ok' => true, 'items' => $out];
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}

	public function versionViewAction(int $id, int $version): array
	{
		try {
			$row = ArticleService::createDefault()->getVersionForViewer($id, $version, $this->viewerId());
			if (!$row) {
				$this->setHttpStatus(404);
				return ['ok' => false, 'error' => 'ARTICLE_NOT_FOUND'];
			}
			return ['ok' => true, 'version' => $row];
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}

	public function moveToGroupAction(int $id): array
	{
		try {
			$body = $this->decodeJsonBody();
			$groupId = (int)($body['group_id'] ?? 0);
			if ($groupId <= 0) {
				$this->setHttpStatus(400);
				return ['ok' => false, 'error' => 'GROUP_ID_REQUIRED'];
			}
			ArticleService::createDefault()->moveToGroup($id, $this->viewerId(), $groupId);
			return ['ok' => true];
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}

	/**
	 * @param array<string,mixed>|null $row
	 */
	private function viewArticleResponse(?array $row, int $id): array
	{
		try {
			if (!$row) {
				$this->setHttpStatus(404);
				return ['ok' => false, 'error' => 'ARTICLE_NOT_FOUND'];
			}
			$cats = (new ArticleCategoryRepository())->getIdsForArticle($id);
			$tags = (new ArticleTagRepository())->getIdsForArticle($id);
			$likesRepo = new ArticleLikeRepository();
			$likes = $likesRepo->countForArticle($id);
			$liked = $this->viewerId() > 0 && $likesRepo->has($id, $this->viewerId());
			return [
				'ok' => true,
				'article' => $row,
				'author' => UserPresenter::brief((int)$row['AUTHOR_ID']),
				'category_ids' => $cats,
				'tag_ids' => $tags,
				'likes' => $likes,
				'liked' => $liked,
			];
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}

	/**
	 * @param array<string,mixed> $row
	 */
	private function briefArticle(array $row): array
	{
		return ArticlePresenter::brief($row);
	}
}
