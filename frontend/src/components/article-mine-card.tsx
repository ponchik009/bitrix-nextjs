'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ArticleCard } from '@/components/article-card';
import { Button } from '@/components/ui/button';
import { apiFetch, isApiError } from '@/lib/api/client';
import type { ArticleBrief } from '@/lib/api/types';

export function ArticleMineCard({ article }: { article: ArticleBrief }) {
	const router = useRouter();
	const [removing, setRemoving] = useState(false);

	async function remove() {
		if (!confirm(`Удалить «${article.TITLE}»?`)) {
			return;
		}
		setRemoving(true);
		const { data, status } = await apiFetch<Record<string, unknown>>(
			`/articles/${article.ID}/remove`,
			{ method: 'POST', body: '{}' },
		);
		setRemoving(false);
		if (status >= 400 || isApiError(data)) {
			toast.error(isApiError(data) ? data.error : 'Не удалось удалить');
			return;
		}
		toast.success('Статья удалена');
		router.refresh();
	}

	return (
		<div className="relative">
			<ArticleCard article={article} href={`/articles/edit/${article.ID}`} />
			<Button
				type="button"
				variant="ghost"
				size="icon-sm"
				className="absolute top-3 right-3 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
				disabled={removing}
				onClick={remove}
				aria-label="Удалить статью"
			>
				<Trash2 className="size-4" />
			</Button>
		</div>
	);
}
