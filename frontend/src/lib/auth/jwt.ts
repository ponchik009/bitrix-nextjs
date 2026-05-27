/** Проверка срока access JWT без верификации подписи (для middleware). */
export function isAccessTokenFresh(token: string | undefined, skewSec = 30): boolean {
	if (!token) {
		return false;
	}
	const parts = token.split('.');
	if (parts.length < 2) {
		return false;
	}
	try {
		const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))) as {
			exp?: number;
		};
		if (typeof payload.exp !== 'number') {
			return false;
		}
		return payload.exp * 1000 > Date.now() + skewSec * 1000;
	} catch {
		return false;
	}
}
