export type User = {
	id: number;
	login: string;
	email: string;
	name: string;
	first_name?: string;
	last_name?: string;
};

export type ArticleBrief = {
	ID: number;
	TITLE: string;
	SLUG: string;
	AUTHOR_ID: number;
	STATUS: number;
	DATE_CREATE: string;
	DATE_UPDATE: string;
	EXCERPT?: string | null;
	GROUP_ID?: number | null;
	category_ids?: number[];
	tag_ids?: number[];
};

export type Article = ArticleBrief & {
	CONTENT_JSON: string;
	GROUP_ID?: number | null;
	PUBLISH_AT?: string | null;
	PUBLISHED_AT?: string | null;
};
