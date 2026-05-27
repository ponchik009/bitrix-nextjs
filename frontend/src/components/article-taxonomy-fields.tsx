'use client';

import { Label } from '@/components/ui/label';
import type { TaxonomyItem } from '@/lib/api/taxonomy';
import { cn } from '@/lib/utils';

type Props = {
	categories: TaxonomyItem[];
	tags: TaxonomyItem[];
	categoryIds: number[];
	tagIds: number[];
	onCategoryChange: (ids: number[]) => void;
	onTagChange: (ids: number[]) => void;
};

function toggleId(ids: number[], id: number): number[] {
	return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}

export function ArticleTaxonomyFields({
	categories,
	tags,
	categoryIds,
	tagIds,
	onCategoryChange,
	onTagChange,
}: Props) {
	if (categories.length === 0 && tags.length === 0) {
		return null;
	}

	return (
		<div className="space-y-4 rounded-lg border border-border/80 bg-muted/15 p-4">
			{categories.length > 0 ? (
				<div className="space-y-2">
					<Label>Категории</Label>
					<div className="flex flex-wrap gap-2">
						{categories.map((c) => {
							const active = categoryIds.includes(c.id);
							return (
								<button
									key={c.id}
									type="button"
									onClick={() => onCategoryChange(toggleId(categoryIds, c.id))}
									className={cn(
										'cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors',
										active
											? 'border-primary bg-primary text-primary-foreground'
											: 'border-border bg-background hover:bg-muted',
									)}
								>
									{c.name}
								</button>
							);
						})}
					</div>
				</div>
			) : null}
			{tags.length > 0 ? (
				<div className="space-y-2">
					<Label>Теги</Label>
					<div className="flex flex-wrap gap-2">
						{tags.map((t) => {
							const active = tagIds.includes(t.id);
							return (
								<button
									key={t.id}
									type="button"
									onClick={() => onTagChange(toggleId(tagIds, t.id))}
									className={cn(
										'cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors',
										active
											? 'border-primary bg-primary/10 text-foreground'
											: 'border-border bg-background hover:bg-muted',
									)}
								>
									#{t.name}
								</button>
							);
						})}
					</div>
				</div>
			) : null}
		</div>
	);
}
