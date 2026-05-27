import { getBitrixApiBaseUrl } from '@/lib/env';
import { normalizeBitrixJson, pickNumber, pickString } from '@/lib/bitrix/normalize';
import type { TokenPair } from '@/lib/auth/cookies';

export async function refreshTokenPair(refreshToken: string): Promise<TokenPair | null> {
	const res = await fetch(`${getBitrixApiBaseUrl()}/auth/refresh`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
		body: JSON.stringify({ refresh_token: refreshToken }),
		cache: 'no-store',
	});
	const text = await res.text();
	let raw: Record<string, unknown> = {};
	try {
		raw = text ? (JSON.parse(text) as Record<string, unknown>) : {};
	} catch {
		return null;
	}
	const data = normalizeBitrixJson(raw);
	const access = pickString(data, 'access_token', 'accessToken');
	const refresh = pickString(data, 'refresh_token', 'refreshToken');
	if (!res.ok || !access || !refresh) {
		return null;
	}
	return {
		access_token: access,
		refresh_token: refresh,
		expires_in: pickNumber(data, 'expires_in', 'expiresIn'),
	};
}
