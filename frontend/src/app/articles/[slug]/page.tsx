import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArticleEngagement } from '@/components/article/article-engagement';
import { ArticleTaxonomyBadges } from '@/components/article-taxonomy-badges';
import { displayAuthorName } from '@/lib/api/author';
import { fetchArticleBySlug, fetchCategories, fetchGroupDetail, fetchMe, fetchTags } from '@/lib/api/server';
import { renderArticleContent } from '@/lib/content/article-content';

type Props = { params: Promise<{ slug: string }> };

export default async function ArticlePage({ params }: Props) {
	const { slug } = await params;
	const [data, categories, tags, user] = await Promise.all([
		fetchArticleBySlug(slug),
		fetchCategories(),
		fetchTags(),
		fetchMe(),
	]);
	if (!data) {
		notFound();
	}
	const { article, author } = data;
	let canEdit = user?.id === article.AUTHOR_ID;
	if (!canEdit && user && article.GROUP_ID && article.GROUP_ID > 0) {
		const group = await fetchGroupDetail(article.GROUP_ID);
		canEdit = group?.myRole === 'admin' || group?.myRole === 'editor';
	}
	const date = new Date(article.DATE_CREATE).toLocaleDateString('ru-RU', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
	});

	return (
		<article className="mx-auto max-w-3xl px-4 py-10">
			<header className="mb-8 space-y-4">
				<div className="flex flex-wrap items-start justify-between gap-3">
				<h1 className="text-3xl font-bold tracking-tight md:text-4xl">{article.TITLE}</h1>
					{canEdit ? (
						<Link
							href={`/articles/edit/${article.ID}`}
							className="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
						>
							Редактировать
						</Link>
					) : null}
				</div>
				<div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
					<span>{displayAuthorName(author)}</span>
					<span aria-hidden>·</span>
					<time dateTime={String(article.DATE_CREATE)}>{date}</time>
				</div>
				<ArticleTaxonomyBadges
					categoryIds={data.category_ids}
					tagIds={data.tag_ids}
					categories={categories}
					tags={tags}
				/>
				{article.EXCERPT ? (
					<p className="text-lg text-muted-foreground">{article.EXCERPT}</p>
				) : null}
			</header>
			{renderArticleContent(article.CONTENT_JSON)}
			<ArticleEngagement
				articleId={article.ID}
				initialLikes={data.likes}
				initialLiked={data.liked}
			/>
		</article>
	);
}
