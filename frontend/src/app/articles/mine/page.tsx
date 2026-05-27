import Link from 'next/link';
import { PenLine } from 'lucide-react';
import { ArticleMineCard } from '@/components/article-mine-card';
import { LinkButton } from '@/components/link-button';
import { fetchMyArticles } from '@/lib/api/server';

export const metadata = { title: 'Мои статьи' };

export default async function MyArticlesPage() {
	const articles = await fetchMyArticles();

	return (
		<div className="mx-auto max-w-3xl px-4 py-10">
			<div className="mb-8 flex items-center justify-between gap-4">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Мои статьи</h1>
					<p className="mt-2 text-muted-foreground">Черновики и публикации</p>
				</div>
				<LinkButton href="/articles/new">
					<PenLine className="mr-2 size-4" aria-hidden />
					Новая
				</LinkButton>
			</div>
			{articles.length === 0 ? (
				<p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
					У вас пока нет статей.{' '}
					<Link href="/articles/new" className="text-primary underline-offset-4 hover:underline">
						Создать первую
					</Link>
				</p>
			) : (
				<ul className="flex flex-col gap-4">
					{articles.map((article) => (
						<li key={article.ID}>
							<ArticleMineCard article={article} />
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
