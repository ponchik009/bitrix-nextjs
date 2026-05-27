<?php

namespace Bitrixnext\Api\Controller;

use Bitrix\Main\Engine\ActionFilter;
use Bitrixnext\Api\Service\TaxonomyService;

final class Taxonomy extends JsonApiController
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
			'categories' => ['prefilters' => $this->prefiltersPublicRead($read)],
			'addCategory' => ['prefilters' => $this->prefiltersAuthWrite($write)],
			'tags' => ['prefilters' => $this->prefiltersPublicRead($read)],
			'addTag' => ['prefilters' => $this->prefiltersAuthWrite($write)],
		];
	}

	public function categoriesAction(): array
	{
		return ['ok' => true, 'items' => TaxonomyService::createDefault()->listCategories()];
	}

	public function addCategoryAction(): array
	{
		try {
			$id = TaxonomyService::createDefault()->createCategory($this->decodeJsonBody());
			$this->setHttpStatus(201);
			return ['ok' => true, 'id' => $id];
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}

	public function tagsAction(): array
	{
		return ['ok' => true, 'items' => TaxonomyService::createDefault()->listTags()];
	}

	public function addTagAction(): array
	{
		try {
			$id = TaxonomyService::createDefault()->createTag($this->decodeJsonBody());
			$this->setHttpStatus(201);
			return ['ok' => true, 'id' => $id];
		} catch (\Bitrix\Main\SystemException $e) {
			return $this->handleServiceException($e);
		}
	}
}
