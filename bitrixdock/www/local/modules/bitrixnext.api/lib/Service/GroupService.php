<?php

namespace Bitrixnext\Api\Service;

use Bitrix\Main\Application;
use Bitrix\Main\SystemException;
use Bitrix\Main\Type\DateTime;
use Bitrixnext\Api\Enum\GroupRole;
use Bitrixnext\Api\Repository\GroupInviteRepository;
use Bitrixnext\Api\Repository\GroupMemberRepository;
use Bitrixnext\Api\Repository\GroupRepository;
use Bitrixnext\Api\Support\UserPresenter;

final class GroupService
{
	public function __construct(
		private GroupRepository $groups,
		private GroupMemberRepository $members,
		private GroupInviteRepository $invites,
	) {
	}

	public static function createDefault(): self
	{
		return new self(
			new GroupRepository(),
			new GroupMemberRepository(),
			new GroupInviteRepository(),
		);
	}

	/**
	 * @return list<array<string,mixed>>
	 */
	public function listMyGroups(int $userId): array
	{
		if ($userId <= 0) {
			return [];
		}
		$ids = $this->members->listGroupIdsForUser($userId);
		return $this->groups->listByIds($ids);
	}

	public function getOneForMember(int $userId, int $groupId): ?array
	{
		if ($userId <= 0) {
			throw new SystemException('AUTH_REQUIRED');
		}
		if (!$this->members->findMembership($userId, $groupId)) {
			throw new SystemException('FORBIDDEN');
		}
		return $this->groups->getById($groupId);
	}

	public function getMyRole(int $userId, int $groupId): ?string
	{
		$m = $this->members->findMembership($userId, $groupId);
		if (!$m) {
			return null;
		}
		return GroupRole::labelFor((int)$m['ROLE']);
	}

	/**
	 * @return list<array{user: array{id: int, login: string, name: string}, role: string, date_join: string}>
	 */
	public function listMembers(int $userId, int $groupId): array
	{
		if ($userId <= 0) {
			throw new SystemException('AUTH_REQUIRED');
		}
		if (!$this->members->findMembership($userId, $groupId)) {
			throw new SystemException('FORBIDDEN');
		}
		$rows = $this->members->listByGroupId($groupId);
		$out = [];
		foreach ($rows as $row) {
			$joined = $row['DATE_JOIN'] ?? '';
			if ($joined instanceof DateTime) {
				$joined = $joined->format('c');
			}
			$out[] = [
				'user' => UserPresenter::brief((int)$row['USER_ID']),
				'role' => GroupRole::labelFor((int)$row['ROLE']),
				'date_join' => (string)$joined,
			];
		}
		return $out;
	}

	public function createGroup(int $userId, array $input): int
	{
		if ($userId <= 0) {
			throw new SystemException('AUTH_REQUIRED');
		}
		$name = trim((string)($input['name'] ?? ''));
		$code = trim((string)($input['code'] ?? ''));
		if ($name === '' || $code === '') {
			throw new SystemException('NAME_CODE_REQUIRED');
		}
		if ($this->groups->getByCode($code)) {
			throw new SystemException('GROUP_CODE_EXISTS');
		}
		$now = new DateTime();
		$res = $this->groups->add([
			'NAME' => $name,
			'CODE' => $code,
			'DESCRIPTION' => isset($input['description']) ? (string)$input['description'] : null,
			'CREATED_BY' => $userId,
			'DATE_CREATE' => $now,
			'ACTIVE' => 'Y',
		]);
		if (!$res->isSuccess()) {
			throw new SystemException(implode('; ', $res->getErrorMessages()));
		}
		$gid = (int)$res->getId();
		$m = $this->members->add([
			'GROUP_ID' => $gid,
			'USER_ID' => $userId,
			'ROLE' => GroupRole::ADMIN,
			'DATE_JOIN' => $now,
		]);
		if (!$m->isSuccess()) {
			throw new SystemException(implode('; ', $m->getErrorMessages()));
		}
		return $gid;
	}

	/**
	 * @return array{token: string, expires_at: string, invite_id: int}
	 */
	public function createInvite(int $actorId, int $groupId, string $roleLabel): array
	{
		if (!$this->members->hasMinRole($actorId, $groupId, GroupRole::ADMIN)) {
			throw new SystemException('FORBIDDEN');
		}
		$role = GroupRole::fromLabel($roleLabel);
		if ($role === null) {
			throw new SystemException('BAD_ROLE');
		}
		$raw = bin2hex(random_bytes(32));
		$hash = hash('sha256', $raw, false);
		$now = new DateTime();
		$expiresAt = DateTime::createFromPhp((new \DateTime('@' . $now->getTimestamp()))->modify('+1 day'));
		$res = $this->invites->add([
			'GROUP_ID' => $groupId,
			'TOKEN_HASH' => $hash,
			'ROLE' => $role,
			'CREATED_BY' => $actorId,
			'DATE_CREATE' => $now,
			'EXPIRES_AT' => $expiresAt,
		]);
		if (!$res->isSuccess()) {
			throw new SystemException(implode('; ', $res->getErrorMessages()));
		}
		return [
			'token' => $raw,
			'expires_at' => $expiresAt->format('c'),
			'invite_id' => (int)$res->getId(),
		];
	}

	public function acceptInvite(int $userId, string $rawToken): void
	{
		if ($userId <= 0) {
			throw new SystemException('AUTH_REQUIRED');
		}
		$hash = hash('sha256', $rawToken, false);
		$row = $this->invites->getByTokenHash($hash);
		if (!$row) {
			throw new SystemException('INVITE_NOT_FOUND');
		}
		if (!empty($row['USED_AT'])) {
			throw new SystemException('INVITE_USED');
		}
		$expires = $row['EXPIRES_AT'];
		$expiresTs = $expires instanceof DateTime
			? $expires->getTimestamp()
			: strtotime((string)$expires);
		if ($expiresTs !== false && $expiresTs < time()) {
			throw new SystemException('INVITE_EXPIRED');
		}
		$groupId = (int)$row['GROUP_ID'];
		if ($this->members->findMembership($userId, $groupId)) {
			throw new SystemException('ALREADY_MEMBER');
		}
		$connection = Application::getConnection();
		$connection->startTransaction();
		try {
			$now = new DateTime();
			$m = $this->members->add([
				'GROUP_ID' => $groupId,
				'USER_ID' => $userId,
				'ROLE' => (int)$row['ROLE'],
				'DATE_JOIN' => $now,
			]);
			if (!$m->isSuccess()) {
				throw new SystemException(implode('; ', $m->getErrorMessages()));
			}
			$this->invites->markUsed((int)$row['ID'], $userId, $now);
			$connection->commitTransaction();
		} catch (\Throwable $e) {
			$connection->rollbackTransaction();
			throw $e;
		}
	}
}
