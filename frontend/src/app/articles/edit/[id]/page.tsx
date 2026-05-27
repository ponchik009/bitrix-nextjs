import { notFound } from 'next/navigation';
import { ArticleEditWorkspace } from '@/components/article-edit-workspace';
import {
	fetchArticleDetailById,
	fetchCategories,
	fetchMyGroups,
	fetchTags,
} from '@/lib/api/server';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
	const { id } = await params;
	const article = (await fetchArticleDetailById(Number(id)))?.article;
	return { title: article ? `Редактор: ${article.TITLE}` : 'Редактор' };
}

export default async function ArticleEditPage({ params }: Props) {
	const { id } = await params;
	const articleId = Number(id);
	if (!Number.isFinite(articleId) || articleId <= 0) {
		notFound();
	}
	const [detail, categories, tags, groups] = await Promise.all([
		fetchArticleDetailById(articleId),
		fetchCategories(),
		fetchTags(),
		fetchMyGroups(),
	]);
	if (!detail) {
		notFound();
	}
	return (
		<ArticleEditWorkspace
			article={detail.article}
			categoryIds={detail.category_ids}
			tagIds={detail.tag_ids}
			categories={categories}
			tags={tags}
			groups={groups}
		/>
	);
}
