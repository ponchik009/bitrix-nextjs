import { mapAuthor, type AuthorBrief } from '@/lib/api/author';
import type { Article, ArticleBrief } from '@/lib/api/types';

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

export function mapArticleBrief(raw: unknown): ArticleBrief | null {
	if (typeof raw !== 'object' || raw === null) {
		return null;
	}
	const row = raw as Record<string, unknown>;
	const id = num(row, 'ID', 'id');
	if (id <= 0) {
		return null;
	}
	return {
		ID: id,
		TITLE: str(row, 'TITLE', 'title'),
		SLUG: str(row, 'SLUG', 'slug'),
		AUTHOR_ID: num(row, 'AUTHOR_ID', 'authorId'),
		STATUS: num(row, 'STATUS', 'status'),
		DATE_CREATE: str(row, 'DATE_CREATE', 'dateCreate'),
		DATE_UPDATE: str(row, 'DATE_UPDATE', 'dateUpdate'),
		EXCERPT: str(row, 'EXCERPT', 'excerpt') || null,
		GROUP_ID: num(row, 'GROUP_ID', 'groupId') || null,
		category_ids: Array.isArray(row.category_ids)
			? (row.category_ids as number[])
			: Array.isArray(row.categoryIds)
				? (row.categoryIds as number[])
				: [],
		tag_ids: Array.isArray(row.tag_ids)
			? (row.tag_ids as number[])
			: Array.isArray(row.tagIds)
				? (row.tagIds as number[])
				: [],
	};
}

export function mapArticle(raw: unknown): Article | null {
	const brief = mapArticleBrief(raw);
	if (!brief) {
		return null;
	}
	const row = raw as Record<string, unknown>;
	const content =
		row.CONTENT_JSON ?? row.contentJson ?? row.content_json ?? '';
	return {
		...brief,
		CONTENT_JSON: typeof content === 'string' ? content : JSON.stringify(content),
		GROUP_ID: num(row, 'GROUP_ID', 'groupId') || null,
		PUBLISH_AT: str(row, 'PUBLISH_AT', 'publishAt') || null,
		PUBLISHED_AT: str(row, 'PUBLISHED_AT', 'publishedAt') || null,
	};
}

export function articlePublicPath(article: ArticleBrief): string {
	const slug = article.SLUG;
	if (!slug) {
		return `/articles/edit/${article.ID}`;
	}
	if (Number(article.STATUS) === ARTICLE_STATUS_PUBLISHED) {
		return `/articles/${encodeURIComponent(slug)}`;
	}
	return `/articles/edit/${article.ID}`;
}

export const ARTICLE_STATUS_PUBLISHED = 3;

export const ARTICLE_STATUS_LABEL: Record<number, string> = {
	1: 'Черновик',
	2: 'По расписанию',
	3: 'Опубликована',
	4: 'В архиве',
};

export type CommentItem = {
	id: number;
	articleId: number;
	authorId: number;
	parentId: number;
	message: string;
	dateCreate: string;
	author: AuthorBrief | null;
	likes: number;
	liked: boolean;
};

export function mapComment(raw: unknown): CommentItem | null {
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
		articleId: num(row, 'ARTICLE_ID', 'articleId'),
		authorId: num(row, 'AUTHOR_ID', 'authorId'),
		parentId: num(row, 'PARENT_ID', 'parentId'),
		message: str(row, 'MESSAGE', 'message'),
		dateCreate: str(row, 'DATE_CREATE', 'dateCreate'),
		author: mapAuthor(row.author),
		likes: num(row, 'likes', 'Likes'),
		liked: row.liked === true || row.liked === 'Y',
	};
}
