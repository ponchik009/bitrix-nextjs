'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { OutputData } from '@editorjs/editorjs';
import { toast } from 'sonner';
import { ArticleGroupMove } from '@/components/article-group-move';
import { ArticleTaxonomyBadges } from '@/components/article-taxonomy-badges';
import { ArticleTaxonomyFields } from '@/components/article-taxonomy-fields';
import { ArticleVersionsPanel } from '@/components/article-versions-panel';
import { BlockEditor } from '@/components/editor/block-editor';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { GroupItem, TaxonomyItem } from '@/lib/api/taxonomy';
import { apiFetch, isApiError } from '@/lib/api/client';
import {
	ARTICLE_STATUS_LABEL,
	ARTICLE_STATUS_PUBLISHED,
} from '@/lib/api/article-mapper';
import { parseEditorInitialData, renderArticleContent } from '@/lib/content/article-content';
import { cn } from '@/lib/utils';
import type { Article } from '@/lib/api/types';

type Props = {
	article: Article;
	categoryIds: number[];
	tagIds: number[];
	categories: TaxonomyItem[];
	tags: TaxonomyItem[];
	groups: GroupItem[];
};

type WorkspaceTab = 'editor' | 'preview';

export function ArticleEditWorkspace({
	article,
	categoryIds: initialCategoryIds,
	tagIds: initialTagIds,
	categories,
	tags,
	groups,
}: Props) {
	const router = useRouter();
	const getDataRef = useRef<(() => Promise<OutputData>) | null>(null);
	const [saving, setSaving] = useState(false);
	const [published, setPublished] = useState(article.STATUS === ARTICLE_STATUS_PUBLISHED);
	const [categoryIds, setCategoryIds] = useState(initialCategoryIds);
	const [tagIds, setTagIds] = useState(initialTagIds);
	const initialData = parseEditorInitialData(article.CONTENT_JSON);

	const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('editor');
	const [previewJson, setPreviewJson] = useState<string | null>(null);
	const [previewBusy, setPreviewBusy] = useState(false);
	const [editorReady, setEditorReady] = useState(false);

	const handleReady = useCallback((getData: () => Promise<OutputData>) => {
		getDataRef.current = getData;
		setEditorReady(true);
	}, []);

	const refreshPreview = useCallback(async () => {
		if (!getDataRef.current) {
			toast.error('Редактор ещё загружается');
			return;
		}
		setPreviewBusy(true);
		try {
			const data = await getDataRef.current();
			setPreviewJson(JSON.stringify(data));
		} catch {
			toast.error('Не удалось построить предпросмотр');
		} finally {
			setPreviewBusy(false);
		}
	}, []);

	useEffect(() => {
		if (workspaceTab === 'preview') {
			void refreshPreview();
		}
	}, [workspaceTab, refreshPreview]);

	async function persist(nextStatus?: 'draft' | 'published') {
		if (!getDataRef.current) {
			toast.error('Редактор ещё загружается');
			return;
		}
		setSaving(true);
		const wasPublished = published;
		try {
			const content = await getDataRef.current();
			const body: Record<string, unknown> = {
				content,
				category_ids: categoryIds,
				tag_ids: tagIds,
			};
			if (nextStatus !== undefined) {
				body.status = nextStatus;
			} else if (published) {
				body.status = 'published';
			}
			const { data, status: httpStatus } = await apiFetch<Record<string, unknown>>(
				`/articles/${article.ID}`,
				{
					method: 'POST',
					body: JSON.stringify(body),
				},
			);
			if (httpStatus >= 400 || isApiError(data)) {
				toast.error(isApiError(data) ? data.error : 'Не удалось сохранить');
				return;
			}
			const targetStatus = nextStatus ?? (published ? 'published' : 'draft');
			const isNowPublished = targetStatus === 'published';
			setPublished(isNowPublished);
			if (nextStatus === 'published') {
				toast.success('Статья опубликована');
				const articlePath = `/articles/${encodeURIComponent(article.SLUG)}`;
				await fetch('/api/revalidate', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ paths: ['/', articlePath] }),
				}).catch(() => undefined);
				router.push(articlePath);
			} else if (nextStatus === 'draft' && wasPublished) {
				toast.success('Статья снята с публикации');
				await fetch('/api/revalidate', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ paths: ['/'] }),
				}).catch(() => undefined);
			} else {
				toast.success('Сохранено');
			}
			router.refresh();
		} catch {
			toast.error('Ошибка сохранения');
		} finally {
			setSaving(false);
		}
	}

	return (
		<div className="mx-auto max-w-3xl px-4 py-8">
			<div className="mb-6 flex flex-wrap items-start justify-between gap-4">
				<div className="space-y-2">
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="secondary">
							{ARTICLE_STATUS_LABEL[published ? ARTICLE_STATUS_PUBLISHED : article.STATUS] ??
								'Статья'}
						</Badge>
					</div>
					<h1 className="text-2xl font-bold tracking-tight">{article.TITLE}</h1>
					<p className="text-sm text-muted-foreground">
						Slug: <span className="font-mono">{article.SLUG}</span>
					</p>
				</div>
				<Link
					href="/articles/mine"
					className="cursor-pointer text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
				>
					← Мои статьи
				</Link>
			</div>

			<div className="mb-6 flex gap-1 rounded-lg border border-border/80 bg-muted/20 p-1">
				<button
					type="button"
					className={cn(
						'flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors',
						workspaceTab === 'editor'
							? 'bg-background text-foreground shadow-sm'
							: 'text-muted-foreground hover:text-foreground',
					)}
					onClick={() => setWorkspaceTab('editor')}
				>
					Редактор
				</button>
				<button
					type="button"
					className={cn(
						'flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors',
						workspaceTab === 'preview'
							? 'bg-background text-foreground shadow-sm'
							: 'text-muted-foreground hover:text-foreground',
					)}
					onClick={() => setWorkspaceTab('preview')}
				>
					Предпросмотр
				</button>
			</div>

			<div className={cn(workspaceTab === 'editor' ? 'block' : 'hidden')}>
				<ArticleTaxonomyFields
					categories={categories}
					tags={tags}
					categoryIds={categoryIds}
					tagIds={tagIds}
					onCategoryChange={setCategoryIds}
					onTagChange={setTagIds}
				/>

				<BlockEditor
					key={article.ID}
					initialData={initialData}
					onReady={handleReady}
					className="mb-6 mt-6"
				/>

				<div className="mb-6 space-y-4">
					{!article.GROUP_ID ? (
						<ArticleGroupMove articleId={article.ID} groups={groups} />
					) : (
						<p className="text-sm text-muted-foreground">
							Статья в группе #{article.GROUP_ID}. Перенос в другую группу недоступен.
						</p>
					)}
					<ArticleVersionsPanel articleId={article.ID} />
				</div>
			</div>

			<div className={cn(workspaceTab === 'preview' ? 'block' : 'hidden', 'mb-6 space-y-4')}>
				<p className="text-sm text-muted-foreground">
					Так статья будет выглядеть на сайте. Категории и теги — как выбрано в редакторе.
				</p>
				{previewBusy && !previewJson ? (
					<div className="rounded-lg border border-dashed border-border py-16 text-center text-muted-foreground">
						Подготовка предпросмотра…
					</div>
				) : previewJson ? (
					<article className="rounded-lg border border-border bg-card px-4 py-8 shadow-sm sm:px-6">
						<header className="mb-8 space-y-4">
							<h1 className="text-3xl font-bold tracking-tight md:text-4xl">{article.TITLE}</h1>
							<ArticleTaxonomyBadges
								categoryIds={categoryIds}
								tagIds={tagIds}
								categories={categories}
								tags={tags}
							/>
							{article.EXCERPT ? (
								<p className="text-lg text-muted-foreground">{article.EXCERPT}</p>
							) : null}
						</header>
						{renderArticleContent(previewJson)}
					</article>
				) : (
					<p className="text-sm text-muted-foreground">Откройте вкладку снова после загрузки редактора.</p>
				)}
				<div className="flex justify-end">
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={previewBusy || !editorReady}
						onClick={() => void refreshPreview()}
					>
						{previewBusy ? 'Обновление…' : 'Обновить предпросмотр'}
					</Button>
				</div>
			</div>

			<div className="flex flex-wrap gap-3 border-t border-border/60 pt-6">
				<Button
					type="button"
					variant="secondary"
					disabled={saving}
					onClick={() => persist()}
				>
					{saving ? 'Сохранение…' : 'Сохранить'}
				</Button>
				{published ? (
					<Button
						type="button"
						variant="outline"
						disabled={saving}
						onClick={() => persist('draft')}
					>
						Снять с публикации
					</Button>
				) : (
					<Button type="button" disabled={saving} onClick={() => persist('published')}>
						Опубликовать
					</Button>
				)}
			</div>
		</div>
	);
}
