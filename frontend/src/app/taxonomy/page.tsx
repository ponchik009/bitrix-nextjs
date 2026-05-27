import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { fetchCategories, fetchTags } from '@/lib/api/server';

export const metadata = { title: 'Категории и теги' };

export default async function TaxonomyPage() {
	const [categories, tags] = await Promise.all([fetchCategories(), fetchTags()]);

	return (
		<div className="mx-auto max-w-3xl px-4 py-10 space-y-10">
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Категории и теги</h1>
				<p className="mt-2 text-muted-foreground">
					Справочник таксономии API. Назначение — при создании и редактировании статей.
				</p>
			</div>
			<section className="space-y-3">
				<h2 className="text-lg font-semibold">Категории</h2>
				{categories.length === 0 ? (
					<p className="text-sm text-muted-foreground">Пока нет категорий</p>
				) : (
					<ul className="flex flex-wrap gap-2">
						{categories.map((c) => (
							<li key={c.id}>
								<Badge variant="secondary">{c.name}</Badge>
								<span className="sr-only"> {c.code}</span>
							</li>
						))}
					</ul>
				)}
			</section>
			<section className="space-y-3">
				<h2 className="text-lg font-semibold">Теги</h2>
				{tags.length === 0 ? (
					<p className="text-sm text-muted-foreground">Пока нет тегов</p>
				) : (
					<ul className="flex flex-wrap gap-2">
						{tags.map((t) => (
							<li key={t.id}>
								<Badge variant="outline">#{t.name}</Badge>
							</li>
						))}
					</ul>
				)}
			</section>
			<p className="text-sm text-muted-foreground">
				<Link href="/" className="text-primary underline-offset-4 hover:underline">
					← На ленту
				</Link>
			</p>
		</div>
	);
}
