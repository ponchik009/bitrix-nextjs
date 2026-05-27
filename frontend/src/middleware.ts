import { NextRequest, NextResponse } from 'next/server';
import { ACCESS_COOKIE, REFRESH_COOKIE } from '@/lib/auth/cookies';
import { applyTokenCookies, clearTokenCookies } from '@/lib/auth/apply-cookies';
import { isAccessTokenFresh } from '@/lib/auth/jwt';
import { refreshTokenPair } from '@/lib/auth/refresh';

const PROTECTED = ['/articles/mine', '/articles/new', '/articles/edit', '/groups', '/invites'];

function needsAuth(pathname: string): boolean {
	return PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function middleware(request: NextRequest) {
	const { pathname } = request.nextUrl;
	const access = request.cookies.get(ACCESS_COOKIE)?.value;
	const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
	const protectedRoute = needsAuth(pathname);

	let response = NextResponse.next();

	if (!isAccessTokenFresh(access) && refresh) {
		const tokens = await refreshTokenPair(refresh);
		if (tokens) {
			applyTokenCookies(response, tokens);
		} else if (protectedRoute) {
			const login = new URL('/login', request.url);
			login.searchParams.set('from', pathname);
			const redirect = NextResponse.redirect(login);
			clearTokenCookies(redirect);
			return redirect;
		}
	}

	if (protectedRoute && !access && !refresh) {
		const login = new URL('/login', request.url);
		login.searchParams.set('from', pathname);
		return NextResponse.redirect(login);
	}

	if (protectedRoute && !isAccessTokenFresh(access) && !refresh) {
		const login = new URL('/login', request.url);
		login.searchParams.set('from', pathname);
		const redirect = NextResponse.redirect(login);
		clearTokenCookies(redirect);
		return redirect;
	}

	return response;
}

export const config = {
	matcher: [
		/*
		 * Только HTML-страницы: не трогаем /api/* (прокси сам обновляет токены)
		 * и статику, иначе неудачный refresh в Edge сбрасывает cookies на каждый fetch.
		 */
		'/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
	],
};
