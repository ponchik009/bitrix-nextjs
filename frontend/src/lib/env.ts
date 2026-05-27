/**
 * Серверные переменные (не попадают в клиентский бандл).
 */
export function getBitrixApiBaseUrl(): string {
	const url =
		process.env.BITRIX_API_URL?.replace(/\/$/, '') ??
		'http://web_server/api/v1';
	return url;
}

export function isProduction(): boolean {
	return process.env.NODE_ENV === 'production';
}
