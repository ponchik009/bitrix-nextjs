'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api/client';
import { normalizeBitrixJson } from '@/lib/bitrix/normalize';

type VersionRow = {
	version: number;
	dateCreate?: string;
};

type Props = { articleId: number };

export function ArticleVersionsPanel({ articleId }: Props) {
	const [open, setOpen] = useState(false);
	const [versions, setVersions] = useState<VersionRow[]>([]);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (!open || versions.length > 0) {
			return;
		}
		setLoading(true);
		void apiFetch<Record<string, unknown>>(`/articles/${articleId}/versions`).then(
			({ data, status }) => {
				setLoading(false);
				const payload = normalizeBitrixJson(data);
				if (status >= 400 || payload.ok !== true) {
					return;
				}
				const items = payload.items ?? payload.Items;
				if (!Array.isArray(items)) {
					return;
				}
				setVersions(
					items.map((row: Record<string, unknown>) => ({
						version: Number(row.version ?? row.VERSION ?? 0),
						dateCreate: String(row.date_create ?? row.DATE_CREATE ?? ''),
					})),
				);
			},
		);
	}, [open, articleId, versions.length]);

	return (
		<div className="rounded-lg border border-border/80">
			<Button
				type="button"
				variant="ghost"
				className="w-full justify-between rounded-lg px-4"
				onClick={() => setOpen((v) => !v)}
			>
				<span className="text-sm font-medium">История версий</span>
				{open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
			</Button>
			{open ? (
				<div className="border-t px-4 py-3">
					{loading ? (
						<p className="text-sm text-muted-foreground">Загрузка…</p>
					) : versions.length === 0 ? (
						<p className="text-sm text-muted-foreground">Версий пока нет</p>
					) : (
						<ul className="space-y-2 text-sm">
							{versions.map((v) => (
								<li key={v.version} className="flex justify-between gap-2">
									<span>v{v.version}</span>
									{v.dateCreate ? (
										<span className="text-muted-foreground">
											{new Date(v.dateCreate).toLocaleString('ru-RU')}
										</span>
									) : null}
								</li>
							))}
						</ul>
					)}
				</div>
			) : null}
		</div>
	);
}
