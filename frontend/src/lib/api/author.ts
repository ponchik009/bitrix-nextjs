export type AuthorBrief = {
	id: number;
	login: string;
	name: string;
};

export function mapAuthor(raw: unknown): AuthorBrief | null {
	if (typeof raw !== 'object' || raw === null) {
		return null;
	}
	const row = raw as Record<string, unknown>;
	const id = Number(row.id ?? row.ID ?? 0);
	if (id <= 0) {
		return null;
	}
	const login = String(row.login ?? row.LOGIN ?? '');
	const name = String(row.name ?? row.NAME ?? '');
	return {
		id,
		login,
		name: name || login || `Пользователь #${id}`,
	};
}

export function displayAuthorName(author: AuthorBrief | null | undefined): string {
	if (!author) {
		return 'Автор';
	}
	return author.name || author.login || `Пользователь #${author.id}`;
}
