<?php

namespace Bitrixnext\Api\Service;

use Bitrix\Main\SystemException;
use Bitrixnext\Api\Repository\CategoryRepository;
use Bitrixnext\Api\Repository\TagRepository;

final class TaxonomyService
{
	public function __construct(
		private CategoryRepository $categories,
		private TagRepository $tags,
	) {
	}

	public static function createDefault(): self
	{
		return new self(new CategoryRepository(), new TagRepository());
	}

	public function listCategories(): array
	{
		return $this->categories->listActive();
	}

	public function listTags(): array
	{
		return $this->tags->listAll();
	}

	public function createCategory(array $input): int
	{
		$name = trim((string)($input['name'] ?? ''));
		$code = trim((string)($input['code'] ?? ''));
		if ($name === '' || $code === '') {
			throw new SystemException('NAME_CODE_REQUIRED');
		}
		$res = $this->categories->add([
			'NAME' => $name,
			'CODE' => $code,
			'PARENT_ID' => isset($input['parent_id']) ? (int)$input['parent_id'] : null,
			'SORT' => isset($input['sort']) ? (int)$input['sort'] : 500,
			'ACTIVE' => 'Y',
		]);
		if (!$res->isSuccess()) {
			throw new SystemException(implode('; ', $res->getErrorMessages()));
		}
		return (int)$res->getId();
	}

	public function createTag(array $input): int
	{
		$name = trim((string)($input['name'] ?? ''));
		$code = trim((string)($input['code'] ?? ''));
		if ($name === '' || $code === '') {
			throw new SystemException('NAME_CODE_REQUIRED');
		}
		if ($this->tags->getByCode($code)) {
			throw new SystemException('TAG_CODE_EXISTS');
		}
		$res = $this->tags->add([
			'NAME' => $name,
			'CODE' => $code,
		]);
		if (!$res->isSuccess()) {
			throw new SystemException(implode('; ', $res->getErrorMessages()));
		}
		return (int)$res->getId();
	}
}
