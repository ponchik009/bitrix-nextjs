'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Label } from '@/components/ui/label';
import type { GroupItem, TaxonomyItem } from '@/lib/api/taxonomy';

type Props = {
	groups: GroupItem[];
	categories: TaxonomyItem[];
	tags: TaxonomyItem[];
	isLoggedIn: boolean;
};

export function FeedFilters({ groups, categories, tags, isLoggedIn }: Props) {
	const router = useRouter();
	const searchParams = useSearchParams();

	const scope = searchParams.get('scope') ?? (isLoggedIn ? 'all' : 'public');
	const groupId = searchParams.get('group_id') ?? '';
	const category = searchParams.get('category') ?? '';
	const tag = searchParams.get('tag') ?? '';

	function update(key: string, value: string) {
		const next = new URLSearchParams(searchParams.toString());
		if (value) {
			next.set(key, value);
		} else {
			next.delete(key);
		}
		if (key !== 'page') {
			next.delete('page');
		}
		const q = next.toString();
		router.push(q ? `/?${q}` : '/');
	}

	return (
		<div className="mb-8 grid gap-4 rounded-xl border border-border/80 bg-muted/15 p-4 sm:grid-cols-2 lg:grid-cols-4">
			{isLoggedIn ? (
				<div className="space-y-2">
					<Label htmlFor="feed-scope">Тип ленты</Label>
					<select
						id="feed-scope"
						className="flex h-9 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm"
						value={scope}
						onChange={(e) => update('scope', e.target.value)}
					>
						<option value="all">Все доступные</option>
						<option value="public">Только публичные</option>
						<option value="group">Только групповые</option>
					</select>
				</div>
			) : null}
			{isLoggedIn && groups.length > 0 ? (
				<div className="space-y-2">
					<Label htmlFor="feed-group">Группа</Label>
					<select
						id="feed-group"
						className="flex h-9 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm"
						value={groupId}
						onChange={(e) => update('group_id', e.target.value)}
					>
						<option value="">Все группы</option>
						{groups.map((g) => (
							<option key={g.id} value={g.id}>
								{g.name}
							</option>
						))}
					</select>
				</div>
			) : null}
			{categories.length > 0 ? (
				<div className="space-y-2">
					<Label htmlFor="feed-category">Категория</Label>
					<select
						id="feed-category"
						className="flex h-9 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm"
						value={category}
						onChange={(e) => update('category', e.target.value)}
					>
						<option value="">Все категории</option>
						{categories.map((c) => (
							<option key={c.id} value={c.id}>
								{c.name}
							</option>
						))}
					</select>
				</div>
			) : null}
			{tags.length > 0 ? (
				<div className="space-y-2">
					<Label htmlFor="feed-tag">Тег</Label>
					<select
						id="feed-tag"
						className="flex h-9 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm"
						value={tag}
						onChange={(e) => update('tag', e.target.value)}
					>
						<option value="">Все теги</option>
						{tags.map((t) => (
							<option key={t.id} value={t.id}>
								#{t.name}
							</option>
						))}
					</select>
				</div>
			) : null}
		</div>
	);
}
