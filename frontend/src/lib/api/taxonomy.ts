export type TaxonomyItem = {
	id: number;
	name: string;
	code: string;
};

function str(row: Record<string, unknown>, ...keys: string[]): string {
	for (const key of keys) {
		const v = row[key];
		if (v != null && v !== '') {
			return String(v);
		}
	}
	return '';
}

function num(row: Record<string, unknown>, ...keys: string[]): number {
	for (const key of keys) {
		const v = row[key];
		if (typeof v === 'number' && !Number.isNaN(v)) {
			return v;
		}
		if (typeof v === 'string' && v !== '' && !Number.isNaN(Number(v))) {
			return Number(v);
		}
	}
	return 0;
}

export function mapTaxonomyItem(raw: unknown): TaxonomyItem | null {
	if (typeof raw !== 'object' || raw === null) {
		return null;
	}
	const row = raw as Record<string, unknown>;
	const id = num(row, 'ID', 'id');
	if (id <= 0) {
		return null;
	}
	return {
		id,
		name: str(row, 'NAME', 'name'),
		code: str(row, 'CODE', 'code'),
	};
}

export type GroupItem = {
	id: number;
	name: string;
	code: string;
	description: string | null;
};

export type GroupMember = {
	userId: number;
	name: string;
	login: string;
	role: 'reader' | 'editor' | 'admin';
	dateJoin: string;
};

export type GroupDetail = GroupItem & {
	members: GroupMember[];
	myRole: 'reader' | 'editor' | 'admin' | null;
};

export function mapGroupMember(raw: unknown): GroupMember | null {
	if (typeof raw !== 'object' || raw === null) {
		return null;
	}
	const row = raw as Record<string, unknown>;
	const user =
		typeof row.user === 'object' && row.user !== null
			? (row.user as Record<string, unknown>)
			: null;
	if (!user) {
		return null;
	}
	const userId = num(user, 'id', 'ID');
	if (userId <= 0) {
		return null;
	}
	const roleRaw = String(row.role ?? 'reader');
	const role = (['reader', 'editor', 'admin'].includes(roleRaw)
		? roleRaw
		: 'reader') as GroupMember['role'];
	return {
		userId,
		name: str(user, 'name', 'NAME'),
		login: str(user, 'login', 'LOGIN'),
		role,
		dateJoin: str(row, 'date_join', 'dateJoin', 'DATE_JOIN'),
	};
}

export function mapGroup(raw: unknown): GroupItem | null {
	if (typeof raw !== 'object' || raw === null) {
		return null;
	}
	const row = raw as Record<string, unknown>;
	const id = num(row, 'ID', 'id');
	if (id <= 0) {
		return null;
	}
	const desc = str(row, 'DESCRIPTION', 'description');
	return {
		id,
		name: str(row, 'NAME', 'name'),
		code: str(row, 'CODE', 'code'),
		description: desc || null,
	};
}
