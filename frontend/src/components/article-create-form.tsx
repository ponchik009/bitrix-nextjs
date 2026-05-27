'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { apiFetch, apiErrorCode, isApiError } from '@/lib/api/client';
import { ArticleTaxonomyFields } from '@/components/article-taxonomy-fields';
import { normalizeBitrixJson, pickNumber } from '@/lib/bitrix/normalize';
import type { TaxonomyItem } from '@/lib/api/taxonomy';
import { formatApiError } from '@/lib/api/errors';

function slugify(title: string): string {
	return title
		.toLowerCase()
		.trim()
		.replace(/[^\p{L}\p{N}\s-]/gu, '')
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-')
		.slice(0, 200);
}

type Props = {
	categories?: TaxonomyItem[];
	tags?: TaxonomyItem[];
	groupId?: number;
	groupName?: string;
};

export function ArticleCreateForm({
	categories = [],
	tags = [],
	groupId,
	groupName,
}: Props) {
	const router = useRouter();
	const [title, setTitle] = useState('');
	const [slug, setSlug] = useState('');
	const [slugTouched, setSlugTouched] = useState(false);
	const [excerpt, setExcerpt] = useState('');
	const [categoryIds, setCategoryIds] = useState<number[]>([]);
	const [tagIds, setTagIds] = useState<number[]>([]);
	const [loading, setLoading] = useState(false);

	function onTitleChange(value: string) {
		setTitle(value);
		if (!slugTouched) {
			setSlug(slugify(value));
		}
	}

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		if (!title.trim() || !slug.trim()) {
			toast.error('Укажите заголовок и slug');
			return;
		}
		setLoading(true);
		const { data, status: httpStatus } = await apiFetch<Record<string, unknown>>('/articles', {
			method: 'POST',
			body: JSON.stringify({
				title: title.trim(),
				slug: slug.trim(),
				excerpt: excerpt.trim() || undefined,
				status: 'draft',
				content: { blocks: [] },
				category_ids: categoryIds,
				tag_ids: tagIds,
				...(groupId ? { group_id: groupId } : {}),
			}),
		});
		setLoading(false);
		if (httpStatus >= 400 || isApiError(data)) {
			toast.error(formatApiError(apiErrorCode(data)));
			return;
		}
		const payload = normalizeBitrixJson(data);
		const id = pickNumber(payload, 'id', 'ID');
		if (!id) {
			toast.error('Черновик создан, но id не получен');
			return;
		}
		toast.success('Черновик создан — откройте редактор');
		router.push(`/articles/edit/${id}`);
		router.refresh();
	}

	return (
		<Card className="shadow-md">
			<CardHeader className="border-b border-border/60 pb-4">
				<CardTitle className="text-xl">Новая статья</CardTitle>
				<CardDescription>
					{groupId && groupName
						? `Статья будет привязана к группе «${groupName}». Текст — в редакторе на следующем шаге.`
						: 'Заполните основные поля. Текст — в блочном редакторе на следующем шаге.'}
				</CardDescription>
				{groupId && groupName ? (
					<Badge variant="secondary" className="mt-2 w-fit">
						Группа: {groupName}
					</Badge>
				) : null}
			</CardHeader>
			<form onSubmit={onSubmit} className="flex flex-col">
				<CardContent className="space-y-5 pt-6">
					<div className="space-y-2">
						<Label htmlFor="title">Заголовок</Label>
						<Input
							id="title"
							required
							value={title}
							onChange={(e) => onTitleChange(e.target.value)}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="slug">URL (slug)</Label>
						<Input
							id="slug"
							required
							value={slug}
							onChange={(e) => {
								setSlugTouched(true);
								setSlug(e.target.value);
							}}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="excerpt">Краткое описание</Label>
						<Input id="excerpt" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
					</div>
					<ArticleTaxonomyFields
						categories={categories}
						tags={tags}
						categoryIds={categoryIds}
						tagIds={tagIds}
						onCategoryChange={setCategoryIds}
						onTagChange={setTagIds}
					/>
					<Button type="submit" className="mt-2 w-full sm:w-auto" disabled={loading}>
						{loading ? 'Создание…' : 'Создать черновик и перейти к редактору'}
					</Button>
				</CardContent>
			</form>
		</Card>
	);
}
