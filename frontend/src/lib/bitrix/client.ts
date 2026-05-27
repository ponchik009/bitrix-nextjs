import { refreshTokenPair } from '@/lib/auth/refresh';
import {
	applyAuthCookies,
	getAccessToken,
	getRefreshToken,
	stripTokensFromBody,
	type TokenPair,
} from '@/lib/auth/cookies';
import { getBitrixApiBaseUrl } from '@/lib/env';
import {
	normalizeBitrixJson,
	pickNumber,
	pickString,
	type BitrixJson,
} from '@/lib/bitrix/normalize';

export type { BitrixJson };

export class BitrixApiError extends Error {
	constructor(
		public status: number,
		public code: string,
		public body: BitrixJson,
	) {
		super(code);
	}
}

type BitrixFetchOptions = {
	method?: string;
	body?: unknown;
	/** Не подставлять Bearer (login/register). */
	skipAuth?: boolean;
	/** Попытка refresh при 401. */
	allowRefresh?: boolean;
	/** ISR для публичных GET (секунды). */
	revalidate?: number;
};

async function parseJson(res: Response): Promise<BitrixJson> {
	const text = await res.text();
	if (!text) {
		return {};
	}
	try {
		return JSON.parse(text) as BitrixJson;
	} catch {
		return { ok: false, error: 'INVALID_JSON' };
	}
}

async function refreshTokens(): Promise<TokenPair | null> {
	const refreshCookie = await getRefreshToken();
	if (!refreshCookie) {
		return null;
	}
	return refreshTokenPair(refreshCookie);
}

/**
 * Серверный запрос к Bitrix API.
 */
export async function bitrixFetch(
	path: string,
	options: BitrixFetchOptions = {},
): Promise<{ response: Response; data: BitrixJson; refreshed?: TokenPair }> {
	const method = options.method ?? 'GET';
	const headers: Record<string, string> = {
		Accept: 'application/json',
	};
	let body: string | undefined;
	if (options.body !== undefined) {
		headers['Content-Type'] = 'application/json';
		body = JSON.stringify(options.body);
	}

	if (!options.skipAuth) {
		const access = await getAccessToken();
		if (access) {
			headers.Authorization = `Bearer ${access}`;
		}
	}

	const url = `${getBitrixApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;

	const cacheMode =
		options.revalidate != null && options.revalidate > 0 && method === 'GET'
			? ({ next: { revalidate: options.revalidate } } as const)
			: ({ cache: 'no-store' as const });

	let response = await fetch(url, {
		method,
		headers,
		body,
		...cacheMode,
	});
	let data = normalizeBitrixJson(await parseJson(response));

	if (
		response.status === 401 &&
		options.allowRefresh !== false &&
		!options.skipAuth
	) {
		const tokens = await refreshTokens();
		if (tokens) {
			headers.Authorization = `Bearer ${tokens.access_token}`;
			response = await fetch(url, {
				method,
				headers,
				body,
				...cacheMode,
			});
			data = normalizeBitrixJson(await parseJson(response));
			return { response, data, refreshed: tokens };
		}
	}

	return { response, data };
}

export function isAuthTokenRoute(pathSegments: string[]): boolean {
	const p = pathSegments.join('/');
	return (
		p === 'auth/login' ||
		p === 'auth/register' ||
		p === 'auth/refresh'
	);
}

export function isAuthLogoutRoute(pathSegments: string[]): boolean {
	return pathSegments.join('/') === 'auth/logout';
}

export function extractTokenPair(data: BitrixJson): TokenPair | null {
	const access = pickString(data, 'access_token', 'accessToken');
	const refresh = pickString(data, 'refresh_token', 'refreshToken');
	if (!access || !refresh) {
		return null;
	}
	return {
		access_token: access,
		refresh_token: refresh,
		expires_in: pickNumber(data, 'expires_in', 'expiresIn'),
	};
}

export { stripTokensFromBody, applyAuthCookies, clearAuthCookies } from '@/lib/auth/cookies';
