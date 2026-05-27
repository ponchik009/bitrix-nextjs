import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { ARTICLE_STATUS_LABEL, articlePublicPath } from '@/lib/api/article-mapper';
import type { ArticleBrief } from '@/lib/api/types';
import type { GroupItem, TaxonomyItem } from '@/lib/api/taxonomy';
import { cn } from '@/lib/utils';

export function ArticleCard({
	article,
	href: hrefOverride,
	groups = [],
	categories = [],
	tags = [],
}: {
	article: ArticleBrief;
	href?: string;
	groups?: GroupItem[];
	categories?: TaxonomyItem[];
	tags?: TaxonomyItem[];
}) {
	const date = new Date(article.DATE_CREATE).toLocaleDateString('ru-RU', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
	});
	const href = hrefOverride ?? articlePublicPath(article);
	const group = groups.find((g) => g.id === article.GROUP_ID);
	const catMap = new Map(categories.map((c) => [c.id, c.name]));
	const tagMap = new Map(tags.map((t) => [t.id, t.name]));

	return (
		<Link
			href={href}
			className={cn(
				'group block rounded-xl border bg-card text-card-foreground shadow-sm',
				'transition-all hover:border-primary/40 hover:bg-muted/25 hover:shadow-md',
			)}
		>
			<div className="space-y-2 p-6">
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="secondary">
						{ARTICLE_STATUS_LABEL[article.STATUS] ?? `Статус ${article.STATUS}`}
					</Badge>
					{group ? <Badge variant="outline">Группа: {group.name}</Badge> : null}
					{article.GROUP_ID && !group ? (
						<Badge variant="outline">Группа #{article.GROUP_ID}</Badge>
					) : null}
					{(article.category_ids ?? []).slice(0, 2).map((id) => {
						const name = catMap.get(id);
						return name ? (
							<Badge key={`c-${id}`} variant="secondary">
								{name}
							</Badge>
						) : null;
					})}
					{(article.tag_ids ?? []).slice(0, 2).map((id) => {
						const name = tagMap.get(id);
						return name ? (
							<Badge key={`t-${id}`} variant="outline">
								#{name}
							</Badge>
						) : null;
					})}
				</div>
				<h2 className="text-xl font-semibold leading-snug tracking-tight group-hover:text-primary">
					{article.TITLE}
				</h2>
				{article.EXCERPT ? (
					<p className="line-clamp-2 text-sm text-muted-foreground">{article.EXCERPT}</p>
				) : null}
				<p className="pt-1 text-xs text-muted-foreground">{date}</p>
			</div>
		</Link>
	);
}
