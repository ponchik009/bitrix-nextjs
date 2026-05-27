'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Heart, Loader2, MessageCircle, Send } from 'lucide-react';
import { toast } from 'sonner';
import { AuthRequiredDialog } from '@/components/auth-required-dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { apiFetch, isApiError } from '@/lib/api/client';
import { CommentItemRow } from '@/components/article/comment-item';
import { mapComment, type CommentItem } from '@/lib/api/article-mapper';
import { normalizeBitrixJson } from '@/lib/bitrix/normalize';
import { formatCountRu } from '@/lib/plural';
import { cn } from '@/lib/utils';

import { useAuth } from '@/components/auth/auth-provider';

type Props = {
	articleId: number;
	initialLikes: number;
	initialLiked: boolean;
};

type AuthModalReason = 'like' | 'comment' | 'session' | null;

export function ArticleEngagement({
	articleId,
	initialLikes,
	initialLiked,
}: Props) {
	const pathname = usePathname();
	const { user, loading: authLoading } = useAuth();
	const isLoggedIn = user !== null;
	const [likes, setLikes] = useState(initialLikes);
	const [liked, setLiked] = useState(initialLiked);
	const [likeLoading, setLikeLoading] = useState(false);
	const [authReason, setAuthReason] = useState<AuthModalReason>(null);

	const [comments, setComments] = useState<CommentItem[]>([]);
	const [commentsLoading, setCommentsLoading] = useState(true);
	const [message, setMessage] = useState('');
	const [submitting, setSubmitting] = useState(false);

	const loadComments = useCallback(async () => {
		setCommentsLoading(true);
		const { data, status } = await apiFetch<Record<string, unknown>>(
			`/articles/${articleId}/comments`,
		);
		setCommentsLoading(false);
		const payload = normalizeBitrixJson(data);
		if (status >= 400 || payload.ok !== true) {
			return;
		}
		const items = payload.items ?? payload.Items;
		if (!Array.isArray(items)) {
			setComments([]);
			return;
		}
		setComments(
			items
				.map((item) => mapComment(item))
				.filter((item): item is CommentItem => item !== null),
		);
	}, [articleId]);

	useEffect(() => {
		void loadComments();
	}, [loadComments]);

	function openAuthModal(reason: AuthModalReason) {
		setAuthReason(reason);
	}

	function closeAuthModal() {
		setAuthReason(null);
	}

	const authModalCopy =
		authReason === 'comment'
			? {
					title: 'Войдите, чтобы комментировать',
					description: 'Комментарии доступны зарегистрированным пользователям.',
				}
			: authReason === 'session'
				? {
						title: 'Сессия истекла',
						description: 'Войдите снова, чтобы продолжить.',
					}
				: {
						title: 'Войдите, чтобы оценить статью',
						description: 'Лайки доступны зарегистрированным пользователям.',
					};

	async function toggleLike() {
		if (!isLoggedIn) {
			openAuthModal('like');
			return;
		}
		setLikeLoading(true);
		const nextLiked = !liked;
		const { data, status } = await apiFetch<Record<string, unknown>>(
			`/articles/${articleId}/likes`,
			{
				method: 'POST',
				body: JSON.stringify({ liked: nextLiked }),
			},
		);
		setLikeLoading(false);
		if (status === 401 || (isApiError(data) && data.error === 'AUTH_REQUIRED')) {
			openAuthModal('session');
			return;
		}
		const payload = normalizeBitrixJson(data);
		if (status >= 400 || payload.ok !== true) {
			toast.error(isApiError(data) ? data.error : 'Не удалось обновить лайк');
			return;
		}
		setLikes(Number(payload.likes ?? likes));
		setLiked(Boolean(payload.liked ?? nextLiked));
	}

	async function submitComment(e: React.FormEvent) {
		e.preventDefault();
		if (!isLoggedIn) {
			openAuthModal('comment');
			return;
		}
		const text = message.trim();
		if (!text) {
			return;
		}
		setSubmitting(true);
		const { data, status } = await apiFetch<Record<string, unknown>>(
			`/articles/${articleId}/comments`,
			{
				method: 'POST',
				body: JSON.stringify({ message: text }),
			},
		);
		setSubmitting(false);
		if (status === 401 || (isApiError(data) && data.error === 'AUTH_REQUIRED')) {
			openAuthModal('session');
			return;
		}
		if (status >= 400 || isApiError(data)) {
			toast.error(isApiError(data) ? data.error : 'Не удалось отправить комментарий');
			return;
		}
		setMessage('');
		toast.success('Комментарий добавлен');
		await loadComments();
	}

	const commentsLabel = formatCountRu(comments.length, [
		'комментарий',
		'комментария',
		'комментариев',
	]);

	return (
		<section className="mt-12 space-y-8">
			<AuthRequiredDialog
				open={authReason !== null}
				onClose={closeAuthModal}
				returnTo={pathname}
				title={authModalCopy.title}
				description={authModalCopy.description}
			/>

			<div className="flex flex-wrap items-center gap-3">
				<Button
					type="button"
					variant={liked ? 'default' : 'outline'}
					size="sm"
					disabled={likeLoading}
					onClick={toggleLike}
					className={cn(liked && 'gap-1.5')}
				>
					{likeLoading ? (
						<Loader2 className="size-4 animate-spin" aria-hidden />
					) : (
						<Heart
							className={cn('size-4', liked && 'fill-current')}
							aria-hidden
						/>
					)}
					{likes}
				</Button>
				<span className="flex items-center gap-1.5 text-sm text-muted-foreground">
					<MessageCircle className="size-4" aria-hidden />
					{commentsLabel}
				</span>
			</div>

			<Separator />

			<div className="space-y-6">
				<h2 className="text-lg font-semibold tracking-tight">Комментарии</h2>

				{authLoading ? (
					<p className="text-sm text-muted-foreground">Проверка входа…</p>
				) : isLoggedIn ? (
					<form onSubmit={submitComment} className="space-y-3">
						<Textarea
							placeholder="Напишите комментарий…"
							rows={3}
							value={message}
							onChange={(e) => setMessage(e.target.value)}
							disabled={submitting}
						/>
						<Button type="submit" size="sm" disabled={submitting || !message.trim()}>
							{submitting ? (
								<Loader2 className="size-4 animate-spin" aria-hidden />
							) : (
								<Send className="size-4" aria-hidden />
							)}
							Отправить
						</Button>
					</form>
				) : (
					<button
						type="button"
						onClick={() => openAuthModal('comment')}
						className="w-full cursor-pointer rounded-lg border border-dashed border-border bg-muted/30 px-4 py-6 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:bg-muted/50 hover:text-foreground"
					>
						Войдите, чтобы оставить комментарий
					</button>
				)}

				{commentsLoading ? (
					<p className="text-sm text-muted-foreground">Загрузка комментариев…</p>
				) : comments.length === 0 ? (
					<p className="text-sm text-muted-foreground">
						Пока нет комментариев. Будьте первым.
					</p>
				) : (
					<ul className="space-y-4">
						{comments.map((c) => (
							<CommentItemRow
								key={c.id}
								comment={c}
								isLoggedIn={isLoggedIn}
								onNeedAuth={() => openAuthModal('comment')}
							/>
						))}
					</ul>
				)}
			</div>
		</section>
	);
}
