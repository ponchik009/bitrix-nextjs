'use client';

import { usePathname } from 'next/navigation';
import { LinkButton } from '@/components/link-button';

export function AuthNavLinks() {
	const pathname = usePathname();

	return (
		<>
			<LinkButton
				href="/login"
				variant={pathname === '/login' ? 'secondary' : 'ghost'}
				size="sm"
				aria-current={pathname === '/login' ? 'page' : undefined}
			>
				Войти
			</LinkButton>
			<LinkButton
				href="/register"
				variant={pathname === '/register' ? 'secondary' : 'ghost'}
				size="sm"
				aria-current={pathname === '/register' ? 'page' : undefined}
			>
				Регистрация
			</LinkButton>
		</>
	);
}
