'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { apiFetch, isApiError } from '@/lib/api/client';
import type { GroupItem } from '@/lib/api/taxonomy';

type Props = {
	articleId: number;
	groups: GroupItem[];
};

export function ArticleGroupMove({ articleId, groups }: Props) {
	const [groupId, setGroupId] = useState('');
	const [loading, setLoading] = useState(false);

	if (groups.length === 0) {
		return null;
	}

	async function move() {
		const id = Number(groupId);
		if (!id) {
			toast.error('Выберите группу');
			return;
		}
		setLoading(true);
		const { data, status } = await apiFetch<Record<string, unknown>>(
			`/articles/${articleId}/move-to-group`,
			{ method: 'POST', body: JSON.stringify({ group_id: id }) },
		);
		setLoading(false);
		if (status >= 400 || isApiError(data)) {
			toast.error(isApiError(data) ? data.error : 'Не удалось перенести');
			return;
		}
		toast.success('Статья привязана к группе');
	}

	return (
		<div className="flex flex-wrap items-end gap-3 rounded-lg border border-border/80 bg-muted/15 p-4">
			<div className="min-w-[12rem] flex-1 space-y-2">
				<Label htmlFor="move-group">Перенести в группу</Label>
				<select
					id="move-group"
					className="flex h-9 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm shadow-xs"
					value={groupId}
					onChange={(e) => setGroupId(e.target.value)}
				>
					<option value="">— выберите —</option>
					{groups.map((g) => (
						<option key={g.id} value={g.id}>
							{g.name}
						</option>
					))}
				</select>
			</div>
			<Button type="button" variant="secondary" disabled={loading || !groupId} onClick={move}>
				{loading ? '…' : 'Перенести'}
			</Button>
		</div>
	);
}
