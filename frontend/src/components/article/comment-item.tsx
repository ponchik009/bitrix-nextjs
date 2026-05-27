'use client';

import { useState } from 'react';
import { Heart, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { displayAuthorName } from '@/lib/api/author';
import type { CommentItem } from '@/lib/api/article-mapper';
import { apiFetch, isApiError } from '@/lib/api/client';
import { normalizeBitrixJson } from '@/lib/bitrix/normalize';
import { cn } from '@/lib/utils';

type Props = {
	comment: CommentItem;
	isLoggedIn: boolean;
	onNeedAuth: () => void;
};

function formatCommentDate(raw: string): string {
	const d = new Date(raw);
	if (Number.isNaN(d.getTime())) {
		return raw;
	}
	return d.toLocaleString('ru-RU', {
		day: 'numeric',
		month: 'short',
		hour: '2-digit',
		minute: '2-digit',
	});
}

export function CommentItemRow({ comment, isLoggedIn, onNeedAuth }: Props) {
	const [likes, setLikes] = useState(comment.likes);
	const [liked, setLiked] = useState(comment.liked);
	const [loading, setLoading] = useState(false);

	async function toggleLike() {
		if (!isLoggedIn) {
			onNeedAuth();
			return;
		}
		setLoading(true);
		const next = !liked;
		const { data, status } = await apiFetch<Record<string, unknown>>(
			`/comments/${comment.id}/likes`,
			{
				method: 'POST',
				body: JSON.stringify({ liked: next }),
			},
		);
		setLoading(false);
		if (status === 401) {
			onNeedAuth();
			return;
		}
		const payload = normalizeBitrixJson(data);
		if (status >= 400 || payload.ok !== true) {
			toast.error(isApiError(data) ? data.error : 'Ошибка лайка');
			return;
		}
		setLikes(Number(payload.likes ?? likes));
		setLiked(Boolean(payload.liked ?? next));
	}

	return (
		<li className="rounded-lg border border-border/80 bg-muted/20 px-4 py-3">
			<div className="mb-2 flex items-start justify-between gap-2">
				<div>
					<p className="text-sm font-medium">{displayAuthorName(comment.author)}</p>
					<p className="text-xs text-muted-foreground">{formatCommentDate(comment.dateCreate)}</p>
				</div>
				<Button
					type="button"
					variant={liked ? 'secondary' : 'ghost'}
					size="icon-sm"
					disabled={loading}
					onClick={toggleLike}
					aria-label="Лайк комментария"
				>
					{loading ? (
						<Loader2 className="size-3.5 animate-spin" />
					) : (
						<Heart className={cn('size-3.5', liked && 'fill-current')} />
					)}
				</Button>
			</div>
			<p className="mb-2 whitespace-pre-wrap text-sm leading-relaxed">{comment.message}</p>
			<p className="text-xs text-muted-foreground">{likes} лайков</p>
		</li>
	);
}
