import { Badge } from '@/components/ui/badge';
import type { TaxonomyItem } from '@/lib/api/taxonomy';

type Props = {
	categoryIds: number[];
	tagIds: number[];
	categories: TaxonomyItem[];
	tags: TaxonomyItem[];
};

export function ArticleTaxonomyBadges({
	categoryIds,
	tagIds,
	categories,
	tags,
}: Props) {
	const catMap = new Map(categories.map((c) => [c.id, c.name]));
	const tagMap = new Map(tags.map((t) => [t.id, t.name]));
	const catNames = categoryIds.map((id) => catMap.get(id)).filter(Boolean);
	const tagNames = tagIds.map((id) => tagMap.get(id)).filter(Boolean);

	if (catNames.length === 0 && tagNames.length === 0) {
		return null;
	}

	return (
		<div className="flex flex-wrap gap-2">
			{catNames.map((name) => (
				<Badge key={`c-${name}`} variant="secondary">
					{name}
				</Badge>
			))}
			{tagNames.map((name) => (
				<Badge key={`t-${name}`} variant="outline">
					#{name}
				</Badge>
			))}
		</div>
	);
}
