export type BitrixJson = Record<string, unknown>;

/**
 * Bitrix Engine отдаёт AjaxJson: { status, data, errors } и camelCase-ключи в data.
 */
export function normalizeBitrixJson(raw: BitrixJson): BitrixJson {
	if (
		typeof raw.status === 'string' &&
		raw.data !== undefined &&
		typeof raw.data === 'object' &&
		raw.data !== null &&
		!Array.isArray(raw.data)
	) {
		return normalizeBitrixJson(raw.data as BitrixJson);
	}
	return raw;
}

export function pickString(
	obj: BitrixJson,
	...keys: string[]
): string | undefined {
	for (const key of keys) {
		const v = obj[key];
		if (typeof v === 'string' && v !== '') {
			return v;
		}
	}
	return undefined;
}

export function pickNumber(
	obj: BitrixJson,
	...keys: string[]
): number | undefined {
	for (const key of keys) {
		const v = obj[key];
		if (typeof v === 'number' && !Number.isNaN(v)) {
			return v;
		}
		if (typeof v === 'string' && v !== '' && !Number.isNaN(Number(v))) {
			return Number(v);
		}
	}
	return undefined;
}
