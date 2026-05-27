import type { NextResponse } from 'next/server';
import { ACCESS_COOKIE, REFRESH_COOKIE, type TokenPair } from '@/lib/auth/cookies';
import { isProduction } from '@/lib/env';

const REFRESH_MAX_AGE = 60 * 60 * 24 * 7;

export function applyTokenCookies(response: NextResponse, tokens: TokenPair): void {
	const secure = isProduction();
	const maxAgeAccess = tokens.expires_in ?? 900;

	response.cookies.set(ACCESS_COOKIE, tokens.access_token, {
		httpOnly: true,
		secure,
		sameSite: 'lax',
		path: '/',
		maxAge: maxAgeAccess,
	});

	response.cookies.set(REFRESH_COOKIE, tokens.refresh_token, {
		httpOnly: true,
		secure,
		sameSite: 'strict',
		path: '/',
		maxAge: REFRESH_MAX_AGE,
	});
}

export function clearTokenCookies(response: NextResponse): void {
	const opts = { httpOnly: true, path: '/', maxAge: 0 };
	response.cookies.set(ACCESS_COOKIE, '', opts);
	response.cookies.set(REFRESH_COOKIE, '', opts);
}
