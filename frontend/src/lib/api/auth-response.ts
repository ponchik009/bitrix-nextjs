import { normalizeBitrixJson } from '@/lib/bitrix/normalize';
import type { User } from '@/lib/api/types';

/** Пользователь из ответа login/register/me (после unwrap Bitrix AjaxJson). */
export function extractAuthUser(data: unknown): User | null {
	if (typeof data !== 'object' || data === null) {
		return null;
	}
	const payload = normalizeBitrixJson(data as Record<string, unknown>);
	const user = payload.user;
	if (typeof user !== 'object' || user === null || Array.isArray(user)) {
		return null;
	}
	const u = user as Record<string, unknown>;
	if (typeof u.id !== 'number' && typeof u.id !== 'string') {
		return null;
	}
	return {
		id: Number(u.id),
		login: String(u.login ?? ''),
		email: String(u.email ?? ''),
		name: String(u.name ?? ''),
		first_name: u.first_name != null ? String(u.first_name) : undefined,
		last_name: u.last_name != null ? String(u.last_name) : undefined,
	};
}

export function isAuthSuccess(data: unknown): boolean {
	if (typeof data !== 'object' || data === null) {
		return false;
	}
	const payload = normalizeBitrixJson(data as Record<string, unknown>);
	return payload.ok === true;
}
