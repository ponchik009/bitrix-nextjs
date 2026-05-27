import { Suspense } from 'react';
import { ArticleCard } from '@/components/article-card';
import { FeedFilters } from '@/components/feed-filters';
import {
	fetchCategories,
	fetchFeedArticles,
	fetchMe,
	fetchMyGroups,
	fetchTags,
	type FeedQuery,
} from '@/lib/api/server';

export const dynamic = 'force-dynamic';

type Props = {
	searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function pickParam(
	params: Record<string, string | string[] | undefined>,
	key: string,
): string | undefined {
	const v = params[key];
	if (Array.isArray(v)) return v[0];
	return v;
}

export default async function HomePage({ searchParams }: Props) {
	const params = await searchParams;
	const user = await fetchMe();
	const query: FeedQuery = {
		scope: (pickParam(params, 'scope') as FeedQuery['scope']) ?? undefined,
		group_id: pickParam(params, 'group_id') ? Number(pickParam(params, 'group_id')) : undefined,
		category: pickParam(params, 'category') ? Number(pickParam(params, 'category')) : undefined,
		tag: pickParam(params, 'tag') ? Number(pickParam(params, 'tag')) : undefined,
		page: pickParam(params, 'page') ? Number(pickParam(params, 'page')) : undefined,
	};

	const [articles, groups, categories, tags] = await Promise.all([
		fetchFeedArticles(query),
		user ? fetchMyGroups() : Promise.resolve([]),
		fetchCategories(),
		fetchTags(),
	]);

	return (
		<div className="mx-auto max-w-3xl px-4 py-10">
			<div className="mb-8">
				<h1 className="text-3xl font-bold tracking-tight">Лента</h1>
				{user ? (
					<p className="mt-2 text-muted-foreground">
						Публичные статьи и материалы из ваших групп
					</p>
				) : (
					<p className="mt-2 text-muted-foreground">
						Опубликованные статьи.{' '}
						<span className="text-foreground/80">Войдите, чтобы писать и комментировать.</span>
					</p>
				)}
			</div>
			<Suspense fallback={null}>
				<FeedFilters
					groups={groups}
					categories={categories}
					tags={tags}
					isLoggedIn={user !== null}
				/>
			</Suspense>
			{articles.length === 0 ? (
				<p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
					По выбранным фильтрам статей не найдено.
				</p>
			) : (
				<ul className="flex flex-col gap-4">
					{articles.map((article) => (
						<li key={article.ID}>
							<ArticleCard article={article} groups={groups} categories={categories} tags={tags} />
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
