import { ArticleCreateForm } from '@/components/article-create-form';
import { fetchCategories, fetchGroupDetail, fetchTags } from '@/lib/api/server';

export const metadata = { title: 'Новая статья' };

type Props = {
	searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function NewArticlePage({ searchParams }: Props) {
	const params = await searchParams;
	const groupParam = Array.isArray(params.group) ? params.group[0] : params.group;
	const groupId = groupParam ? Number(groupParam) : undefined;
	const [categories, tags, group] = await Promise.all([
		fetchCategories(),
		fetchTags(),
		groupId && Number.isFinite(groupId) ? fetchGroupDetail(groupId) : Promise.resolve(null),
	]);
	return (
		<div className="mx-auto max-w-2xl px-4 py-10">
			<ArticleCreateForm
				categories={categories}
				tags={tags}
				groupId={group?.id}
				groupName={group?.name}
			/>
		</div>
	);
}
