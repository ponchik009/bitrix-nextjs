import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
	applyTokenCookies,
	clearTokenCookies,
} from '@/lib/auth/apply-cookies';

export const ACCESS_COOKIE = 'bn_access';
export const REFRESH_COOKIE = 'bn_refresh';

export type TokenPair = {
	access_token: string;
	refresh_token: string;
	expires_in?: number;
};

export async function getAccessToken(): Promise<string | undefined> {
	const store = await cookies();
	return store.get(ACCESS_COOKIE)?.value;
}

export async function getRefreshToken(): Promise<string | undefined> {
	const store = await cookies();
	return store.get(REFRESH_COOKIE)?.value;
}

export function applyAuthCookies(
	response: NextResponse,
	tokens: TokenPair,
): void {
	applyTokenCookies(response, tokens);
}

export function clearAuthCookies(response: NextResponse): void {
	clearTokenCookies(response);
}

/** Убираем токены из JSON перед отдачей клиенту. */
export function stripTokensFromBody<T extends Record<string, unknown>>(body: T): T {
	const next = { ...body };
	delete next.access_token;
	delete next.refresh_token;
	delete next.expires_in;
	delete next.token_type;
	return next;
}
