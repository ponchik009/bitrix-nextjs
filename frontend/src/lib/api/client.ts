/**
 * Клиентский fetch только на /api/v1/* (прокси Next → Bitrix).
 * Токены в httpOnly cookies — credentials: 'include'.
 */

import { normalizeBitrixJson } from '@/lib/bitrix/normalize';

export type ApiError = {
	ok: false;
	error: string;
};

export type ApiSuccess<T> = { ok: true } & T;

export function unwrapApiPayload(data: unknown): Record<string, unknown> {
	if (typeof data !== 'object' || data === null) {
		return {};
	}
	return normalizeBitrixJson(data as Record<string, unknown>);
}

export function isApiError(data: unknown): data is ApiError {
	const payload = unwrapApiPayload(data);
	return payload.ok === false;
}

export function isApiSuccess(data: unknown): boolean {
	const payload = unwrapApiPayload(data);
	return payload.ok === true;
}

export function apiErrorCode(data: unknown): string {
	const payload = unwrapApiPayload(data);
	return String(payload.error ?? 'UNKNOWN_ERROR');
}

export async function apiFetch<T extends Record<string, unknown>>(
	path: string,
	init?: RequestInit,
): Promise<{ data: T | ApiError; status: number }> {
	const url = path.startsWith('/api/v1') ? path : `/api/v1${path.startsWith('/') ? path : `/${path}`}`;
	const headers = new Headers(init?.headers);
	if (init?.body && !headers.has('Content-Type')) {
		headers.set('Content-Type', 'application/json');
	}

	const res = await fetch(url, {
		...init,
		headers,
		credentials: 'include',
	});

	const text = await res.text();
	let data: T | ApiError;
	try {
		const parsed = text
			? (JSON.parse(text) as T | ApiError)
			: ({ ok: false, error: 'EMPTY_RESPONSE' } as ApiError);
		data = parsed;
	} catch {
		data = { ok: false, error: 'INVALID_RESPONSE' } as ApiError;
	}
	return { data, status: res.status };
}
