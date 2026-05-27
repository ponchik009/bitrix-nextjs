<?php



namespace Bitrixnext\Api\Controller;



use Bitrix\Main\Engine\ActionFilter;

use Bitrixnext\Api\Repository\ArticleCategoryRepository;

use Bitrixnext\Api\Repository\ArticleTagRepository;

use Bitrixnext\Api\Service\ArticleService;

use Bitrixnext\Api\Service\GroupService;

use Bitrixnext\Api\Support\ArticlePresenter;



final class Groups extends JsonApiController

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

			'index' => ['prefilters' => $this->prefiltersAuthRead($read)],

			'view' => ['prefilters' => $this->prefiltersAuthRead($read)],

			'articles' => ['prefilters' => $this->prefiltersAuthRead($read)],

			'add' => ['prefilters' => $this->prefiltersAuthWrite($write)],

			'createInvite' => ['prefilters' => $this->prefiltersAuthWrite($write)],

		];

	}



	public function indexAction(): array

	{

		$items = GroupService::createDefault()->listMyGroups($this->viewerId());

		return ['ok' => true, 'items' => $items];

	}



	public function viewAction(int $groupId): array

	{

		try {

			$row = GroupService::createDefault()->getOneForMember($this->viewerId(), $groupId);

			if (!$row) {

				$this->setHttpStatus(404);

				return ['ok' => false, 'error' => 'GROUP_NOT_FOUND'];

			}

			return [

				'ok' => true,

				'group' => $row,

				'members' => GroupService::createDefault()->listMembers($this->viewerId(), $groupId),

				'my_role' => GroupService::createDefault()->getMyRole($this->viewerId(), $groupId),

			];

		} catch (\Bitrix\Main\SystemException $e) {

			return $this->handleServiceException($e);

		}

	}



	public function addAction(): array

	{

		try {

			$id = GroupService::createDefault()->createGroup($this->viewerId(), $this->decodeJsonBody());

			$this->setHttpStatus(201);

			return ['ok' => true, 'id' => $id];

		} catch (\Bitrix\Main\SystemException $e) {

			return $this->handleServiceException($e);

		}

	}



	public function createInviteAction(int $groupId): array

	{

		try {

			$body = $this->decodeJsonBody();

			$role = (string)($body['role'] ?? 'reader');

			$data = GroupService::createDefault()->createInvite($this->viewerId(), $groupId, $role);

			$this->setHttpStatus(201);

			return ['ok' => true] + $data;

		} catch (\Bitrix\Main\SystemException $e) {

			return $this->handleServiceException($e);

		}

	}



	public function articlesAction(int $groupId): array

	{

		try {

			$list = ArticleService::createDefault()->listByGroup($this->viewerId(), $groupId);

			$catRepo = new ArticleCategoryRepository();

			$tagRepo = new ArticleTagRepository();

			$items = [];

			foreach ($list as $row) {

				$id = (int)$row['ID'];

				$items[] = ArticlePresenter::brief($row, $catRepo->getIdsForArticle($id), $tagRepo->getIdsForArticle($id));

			}

			return ['ok' => true, 'items' => $items];

		} catch (\Bitrix\Main\SystemException $e) {

			return $this->handleServiceException($e);

		}

	}

}


