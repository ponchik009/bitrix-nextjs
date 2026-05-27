/** Склонение по правилам русского языка (1 / 2–4 / 5+). */
export function pluralRu(
	count: number,
	forms: [one: string, few: string, many: string],
): string {
	const n = Math.abs(Math.trunc(count));
	const mod100 = n % 100;
	const mod10 = n % 10;
	if (mod100 >= 11 && mod100 <= 14) {
		return forms[2];
	}
	if (mod10 === 1) {
		return forms[0];
	}
	if (mod10 >= 2 && mod10 <= 4) {
		return forms[1];
	}
	return forms[2];
}

export function formatCountRu(
	count: number,
	forms: [one: string, few: string, many: string],
): string {
	return `${count} ${pluralRu(count, forms)}`;
}
