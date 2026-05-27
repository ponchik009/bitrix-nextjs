'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Copy, Link2, PenLine, Users } from 'lucide-react';
import { toast } from 'sonner';
import { ArticleCard } from '@/components/article-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiFetch, apiErrorCode, isApiError } from '@/lib/api/client';
import type { GroupDetail } from '@/lib/api/taxonomy';
import { normalizeBitrixJson } from '@/lib/bitrix/normalize';
import { formatApiError } from '@/lib/api/errors';
import type { ArticleBrief } from '@/lib/api/types';

const ROLE_LABEL: Record<string, string> = {
	reader: 'Читатель',
	editor: 'Редактор',
	admin: 'Администратор',
};

type Props = {
	group: GroupDetail;
	articles: ArticleBrief[];
};

export function GroupWorkspace({ group, articles }: Props) {
	const [membersOpen, setMembersOpen] = useState(false);
	const [role, setRole] = useState<'reader' | 'editor' | 'admin'>('reader');
	const [inviteUrl, setInviteUrl] = useState('');
	const [loading, setLoading] = useState(false);

	const canEdit = group.myRole === 'editor' || group.myRole === 'admin';
	const canInvite = group.myRole === 'admin';

	async function createInvite(e: React.FormEvent) {
		e.preventDefault();
		setLoading(true);
		const { data, status } = await apiFetch<Record<string, unknown>>(
			`/groups/${group.id}/invites`,
			{ method: 'POST', body: JSON.stringify({ role }) },
		);
		setLoading(false);
		const payload = normalizeBitrixJson(data);
		if (status >= 400 || isApiError(data)) {
			toast.error(formatApiError(apiErrorCode(data)));
			return;
		}
		const token = String(payload.token ?? '');
		if (!token) {
			toast.error('Токен не получен');
			return;
		}
		const url = `${window.location.origin}/invites/accept?token=${encodeURIComponent(token)}`;
		setInviteUrl(url);
		toast.success('Ссылка приглашения создана');
	}

	function copyInvite() {
		if (!inviteUrl) return;
		void navigator.clipboard.writeText(inviteUrl);
		toast.success('Скопировано');
	}

	return (
		<div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 lg:flex-row">
			<aside className="order-2 w-full shrink-0 space-y-4 lg:order-1 lg:w-64">
				<Button
					type="button"
					variant="outline"
					className="w-full justify-start"
					onClick={() => setMembersOpen((v) => !v)}
				>
					<Users className="mr-2 size-4" aria-hidden />
					Участники ({group.members.length})
				</Button>
				{membersOpen ? (
					<Card>
						<CardContent className="max-h-72 overflow-y-auto p-0">
							<ul className="divide-y text-sm">
								{group.members.map((member) => (
									<li key={member.userId} className="flex items-center justify-between gap-2 px-3 py-2">
										<span className="truncate">{member.name || member.login}</span>
										<Badge variant="secondary" className="shrink-0 text-xs">
											{ROLE_LABEL[member.role] ?? member.role}
										</Badge>
									</li>
								))}
							</ul>
						</CardContent>
					</Card>
				) : null}
				{canInvite ? (
					<Card>
						<CardHeader className="pb-3">
							<CardTitle className="flex items-center gap-2 text-sm">
								<Link2 className="size-4" aria-hidden />
								Приглашение
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<form onSubmit={createInvite} className="space-y-3">
								<div className="space-y-1">
									<Label htmlFor="role" className="text-xs">
										Роль
									</Label>
									<select
										id="role"
										className="flex h-8 w-full cursor-pointer rounded-md border border-input bg-transparent px-2 text-xs"
										value={role}
										onChange={(e) =>
											setRole(e.target.value as 'reader' | 'editor' | 'admin')
										}
									>
										<option value="reader">Читатель</option>
										<option value="editor">Редактор</option>
										<option value="admin">Администратор</option>
									</select>
								</div>
								<Button type="submit" size="sm" className="w-full" disabled={loading}>
									{loading ? '…' : 'Ссылка'}
								</Button>
							</form>
							{inviteUrl ? (
								<div className="flex gap-1">
									<Input readOnly value={inviteUrl} className="h-8 font-mono text-[10px]" />
									<Button type="button" variant="outline" size="icon-sm" onClick={copyInvite}>
										<Copy className="size-3.5" />
									</Button>
								</div>
							) : null}
						</CardContent>
					</Card>
				) : null}
			</aside>

			<div className="order-1 min-w-0 flex-1 lg:order-2">
				<Link
					href="/groups"
					className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
				>
					← Все группы
				</Link>
				<header className="mt-4 mb-6 space-y-2">
					<div className="flex flex-wrap items-center gap-2">
						<h1 className="text-3xl font-bold tracking-tight">{group.name}</h1>
						{group.myRole ? (
							<Badge variant="outline">{ROLE_LABEL[group.myRole] ?? group.myRole}</Badge>
						) : null}
					</div>
					<p className="font-mono text-sm text-muted-foreground">{group.code}</p>
					{group.description ? (
						<p className="text-muted-foreground">{group.description}</p>
					) : null}
				</header>

				<div className="mb-6 flex flex-wrap items-center justify-between gap-3">
					<h2 className="text-lg font-semibold">Статьи группы</h2>
					{canEdit ? (
						<Button render={<Link href={`/articles/new?group=${group.id}`} />}>
							<PenLine className="mr-2 size-4" aria-hidden />
							Написать статью
						</Button>
					) : null}
				</div>

				{articles.length === 0 ? (
					<p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
						{canEdit
							? 'Пока нет статей. Создайте первую — она сразу будет привязана к группе.'
							: 'В этой группе пока нет опубликованных статей.'}
					</p>
				) : (
					<ul className="flex flex-col gap-4">
						{articles.map((article) => (
							<li key={article.ID}>
								<ArticleCard article={article} />
							</li>
						))}
					</ul>
				)}
			</div>
		</div>
	);
}
