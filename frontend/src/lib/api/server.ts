import 'server-only';

import { cache } from 'react';
import { extractAuthUser, isAuthSuccess } from '@/lib/api/auth-response';
import { mapAuthor, type AuthorBrief } from '@/lib/api/author';
import { mapArticle, mapArticleBrief } from '@/lib/api/article-mapper';
import { mapGroup, mapGroupMember, mapTaxonomyItem, type GroupDetail, type GroupItem, type TaxonomyItem } from '@/lib/api/taxonomy';
import { bitrixFetch } from '@/lib/bitrix/client';
import { normalizeBitrixJson } from '@/lib/bitrix/normalize';
import type { Article, ArticleBrief, User } from '@/lib/api/types';

export const fetchMe = cache(async (): Promise<User | null> => {
	const { response, data } = await bitrixFetch('/auth/me');
	if (!response.ok || !isAuthSuccess(data)) {
		return null;
	}
	return extractAuthUser(data);
});

export async function fetchPublishedArticles(): Promise<ArticleBrief[]> {
	return fetchFeedArticles({});
}

export type FeedQuery = {
	scope?: 'all' | 'public' | 'group';
	group_id?: number;
	category?: number;
	tag?: number;
	page?: number;
};

function buildFeedQuery(params: FeedQuery): string {
	const q = new URLSearchParams();
	if (params.scope) q.set('scope', params.scope);
	if (params.group_id) q.set('group_id', String(params.group_id));
	if (params.category) q.set('category', String(params.category));
	if (params.tag) q.set('tag', String(params.tag));
	if (params.page) q.set('page', String(params.page));
	const s = q.toString();
	return s ? `?${s}` : '';
}

export async function fetchFeedArticles(params: FeedQuery = {}): Promise<ArticleBrief[]> {
	const { response, data } = await bitrixFetch(`/articles${buildFeedQuery(params)}`);
	const payload = normalizeBitrixJson(data);
	if (!response.ok || payload.ok !== true) {
		return [];
	}
	const items = payload.items ?? payload.Items;
	if (!Array.isArray(items)) {
		return [];
	}
	return items
		.map((item) => mapArticleBrief(item))
		.filter((item): item is ArticleBrief => item !== null);
}

export async function fetchArticleBySlug(slug: string): Promise<{
	article: Article;
	author: AuthorBrief | null;
	category_ids: number[];
	tag_ids: number[];
	likes: number;
	liked: boolean;
} | null> {
	const decoded = decodeURIComponent(slug);
	const { response, data } = await bitrixFetch(
		`/articles/by-slug/${encodeURIComponent(decoded)}`,
	);
	const payload = normalizeBitrixJson(data);
	if (!response.ok || payload.ok !== true) {
		return null;
	}
	const article = mapArticle(payload.article);
	if (!article) {
		return null;
	}
	return {
		article,
		author: mapAuthor(payload.author),
		category_ids: Array.isArray(payload.category_ids)
			? (payload.category_ids as number[])
			: Array.isArray(payload.categoryIds)
				? (payload.categoryIds as number[])
				: [],
		tag_ids: Array.isArray(payload.tag_ids)
			? (payload.tag_ids as number[])
			: Array.isArray(payload.tagIds)
				? (payload.tagIds as number[])
				: [],
		likes: Number(payload.likes ?? 0),
		liked: Boolean(payload.liked),
	};
}

export async function fetchArticleById(id: number): Promise<Article | null> {
	const detail = await fetchArticleDetailById(id);
	return detail?.article ?? null;
}

export async function fetchArticleDetailById(id: number): Promise<{
	article: Article;
	category_ids: number[];
	tag_ids: number[];
} | null> {
	const { response, data } = await bitrixFetch(`/articles/${id}`);
	const payload = normalizeBitrixJson(data);
	if (!response.ok || payload.ok !== true) {
		return null;
	}
	const article = mapArticle(payload.article);
	if (!article) {
		return null;
	}
	return {
		article,
		category_ids: Array.isArray(payload.category_ids)
			? (payload.category_ids as number[])
			: Array.isArray(payload.categoryIds)
				? (payload.categoryIds as number[])
				: [],
		tag_ids: Array.isArray(payload.tag_ids)
			? (payload.tag_ids as number[])
			: Array.isArray(payload.tagIds)
				? (payload.tagIds as number[])
				: [],
	};
}

export async function fetchCategories(): Promise<TaxonomyItem[]> {
	const { response, data } = await bitrixFetch('/categories', { revalidate: 60 });
	const payload = normalizeBitrixJson(data);
	if (!response.ok || payload.ok !== true) {
		return [];
	}
	const items = payload.items ?? payload.Items;
	if (!Array.isArray(items)) {
		return [];
	}
	return items
		.map((item) => mapTaxonomyItem(item))
		.filter((item): item is TaxonomyItem => item !== null);
}

export async function fetchTags(): Promise<TaxonomyItem[]> {
	const { response, data } = await bitrixFetch('/tags', { revalidate: 60 });
	const payload = normalizeBitrixJson(data);
	if (!response.ok || payload.ok !== true) {
		return [];
	}
	const items = payload.items ?? payload.Items;
	if (!Array.isArray(items)) {
		return [];
	}
	return items
		.map((item) => mapTaxonomyItem(item))
		.filter((item): item is TaxonomyItem => item !== null);
}

export async function fetchMyGroups(): Promise<GroupItem[]> {
	const { response, data } = await bitrixFetch('/groups');
	const payload = normalizeBitrixJson(data);
	if (!response.ok || payload.ok !== true) {
		return [];
	}
	const items = payload.items ?? payload.Items;
	if (!Array.isArray(items)) {
		return [];
	}
	return items
		.map((item) => mapGroup(item))
		.filter((item): item is GroupItem => item !== null);
}

export async function fetchGroup(id: number): Promise<GroupItem | null> {
	const detail = await fetchGroupDetail(id);
	return detail;
}

export async function fetchGroupDetail(id: number): Promise<GroupDetail | null> {
	const { response, data } = await bitrixFetch(`/groups/${id}`);
	const payload = normalizeBitrixJson(data);
	if (!response.ok || payload.ok !== true) {
		return null;
	}
	const group = mapGroup(payload.group);
	if (!group) {
		return null;
	}
	const membersRaw = payload.members ?? payload.Members;
	const members = Array.isArray(membersRaw)
		? membersRaw
				.map((item) => mapGroupMember(item))
				.filter((item): item is NonNullable<ReturnType<typeof mapGroupMember>> => item !== null)
		: [];
	const roleRaw = String(payload.my_role ?? payload.myRole ?? '');
	const myRole = (['reader', 'editor', 'admin'].includes(roleRaw)
		? roleRaw
		: null) as GroupDetail['myRole'];
	return { ...group, members, myRole };
}

export async function fetchGroupArticles(groupId: number): Promise<ArticleBrief[]> {
	const { response, data } = await bitrixFetch(`/groups/${groupId}/articles`);
	const payload = normalizeBitrixJson(data);
	if (!response.ok || payload.ok !== true) {
		return [];
	}
	const items = payload.items ?? payload.Items;
	if (!Array.isArray(items)) {
		return [];
	}
	return items
		.map((item) => mapArticleBrief(item))
		.filter((item): item is ArticleBrief => item !== null);
}

export async function fetchMyArticles(): Promise<ArticleBrief[]> {
	const { response, data } = await bitrixFetch('/articles/mine');
	const payload = normalizeBitrixJson(data);
	if (!response.ok || payload.ok !== true) {
		return [];
	}
	const items = payload.items ?? payload.Items;
	if (!Array.isArray(items)) {
		return [];
	}
	return items
		.map((item) => mapArticleBrief(item))
		.filter((item): item is ArticleBrief => item !== null);
}
