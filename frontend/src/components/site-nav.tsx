'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PenLine, BookOpen, Users } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { AuthNavLinks } from '@/components/auth-nav-links';
import { LinkButton } from '@/components/link-button';
import { UserMenu } from '@/components/user-menu';
import { cn } from '@/lib/utils';

function navVariant(active: boolean) {
	return active ? 'secondary' : 'ghost';
}

function isActive(pathname: string, href: string, exact = false): boolean {
	if (exact) {
		return pathname === href;
	}
	return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteNav() {
	const pathname = usePathname();
	const { user } = useAuth();

	return (
		<header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
			<div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
				<Link
					href="/"
					className={cn(
						'flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 -ml-2 font-semibold tracking-tight transition-colors hover:bg-muted/60',
						isActive(pathname, '/', true) && 'bg-secondary',
					)}
				>
					<BookOpen className="size-5 text-primary" aria-hidden />
					BitrixNext
				</Link>
				<nav className="flex items-center gap-1 text-sm">
					<LinkButton
						href="/"
						variant={navVariant(isActive(pathname, '/', true))}
						size="sm"
						aria-current={isActive(pathname, '/', true) ? 'page' : undefined}
					>
						Лента
					</LinkButton>
					{user ? (
						<>
							<LinkButton
								href="/articles/mine"
								variant={navVariant(isActive(pathname, '/articles/mine'))}
								size="sm"
								aria-current={isActive(pathname, '/articles/mine') ? 'page' : undefined}
							>
								Мои статьи
							</LinkButton>
							<LinkButton
								href="/groups"
								variant={navVariant(isActive(pathname, '/groups'))}
								size="sm"
								aria-current={isActive(pathname, '/groups') ? 'page' : undefined}
							>
								<Users className="mr-1 size-4" aria-hidden />
								Группы
							</LinkButton>
							<LinkButton
								href="/articles/new"
								variant={navVariant(isActive(pathname, '/articles/new') || pathname.startsWith('/articles/edit'))}
								size="sm"
								aria-current={
									isActive(pathname, '/articles/new') || pathname.startsWith('/articles/edit')
										? 'page'
										: undefined
								}
							>
								<PenLine className="mr-1 size-4" aria-hidden />
								Написать
							</LinkButton>
							<UserMenu user={user} />
						</>
					) : (
						<AuthNavLinks />
					)}
				</nav>
			</div>
		</header>
	);
}
