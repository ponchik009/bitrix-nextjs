import { NextRequest, NextResponse } from 'next/server';
import { getRefreshToken } from '@/lib/auth/cookies';
import {
	applyAuthCookies,
	bitrixFetch,
	clearAuthCookies,
	extractTokenPair,
	isAuthLogoutRoute,
	isAuthTokenRoute,
	stripTokensFromBody,
} from '@/lib/bitrix/client';

type RouteContext = { params: Promise<{ path: string[] }> };

async function handle(request: NextRequest, context: RouteContext) {
	const { path } = await context.params;
	const pathStr = path.join('/');

	let body: unknown;
	if (request.method !== 'GET' && request.method !== 'HEAD') {
		try {
			body = await request.json();
		} catch {
			body = undefined;
		}
	}

	if (isAuthLogoutRoute(path)) {
		const refresh = (body as { refresh_token?: string })?.refresh_token
			?? (await getRefreshToken());
		const { response, data } = await bitrixFetch(`/${pathStr}`, {
			method: 'POST',
			body: refresh ? { refresh_token: refresh } : {},
			skipAuth: true,
			allowRefresh: false,
		});
		const res = NextResponse.json(data, { status: response.status });
		clearAuthCookies(res);
		return res;
	}

	const skipAuth = isAuthTokenRoute(path);
	const { response, data, refreshed } = await bitrixFetch(`/${pathStr}`, {
		method: request.method,
		body,
		skipAuth,
		allowRefresh: !skipAuth,
	});

	const tokensFromBody = isAuthTokenRoute(path) ? extractTokenPair(data) : null;
	const tokens = tokensFromBody ?? refreshed ?? null;

	const clientBody =
		tokensFromBody !== null ? stripTokensFromBody(data) : data;

	const res = NextResponse.json(clientBody, { status: response.status });

	if (process.env.BITRIXNEXT_DEBUG === '1') {
		console.log('[api-proxy]', request.method, pathStr, response.status, clientBody);
	}

	if (tokens) {
		applyAuthCookies(res, tokens);
	}

	// Не сбрасываем cookies на 401: bitrixFetch уже пробовал refresh;
	// явный logout очищает cookies в ветке isAuthLogoutRoute выше.
	return res;
}

export async function GET(request: NextRequest, context: RouteContext) {
	return handle(request, context);
}

export async function POST(request: NextRequest, context: RouteContext) {
	return handle(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext) {
	return handle(request, context);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
	return handle(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
	return handle(request, context);
}

export async function OPTIONS() {
	return new NextResponse(null, {
		status: 204,
		headers: {
			Allow: 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
		},
	});
}
