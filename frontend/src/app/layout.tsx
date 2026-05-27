import type { Metadata } from 'next';
import { Manrope, JetBrains_Mono } from 'next/font/google';
import { AuthProvider } from '@/components/auth/auth-provider';
import { SiteFooter } from '@/components/site-footer';
import { SiteNav } from '@/components/site-nav';
import { Toaster } from '@/components/ui/sonner';
import { fetchMe } from '@/lib/api/server';
import './globals.css';

const sans = Manrope({
	variable: '--font-sans',
	subsets: ['latin', 'cyrillic'],
	display: 'swap',
});

const heading = Manrope({
	variable: '--font-heading',
	subsets: ['latin', 'cyrillic'],
	weight: ['600', '700', '800'],
	display: 'swap',
});

const mono = JetBrains_Mono({
	variable: '--font-geist-mono',
	subsets: ['latin', 'cyrillic'],
	display: 'swap',
});

export const metadata: Metadata = {
	title: {
		default: 'BitrixNext',
		template: '%s · BitrixNext',
	},
	description: 'Блог на Bitrix API и Next.js',
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const user = await fetchMe();
	return (
		<html lang="ru" className={`${sans.variable} ${heading.variable} ${mono.variable} h-full`}>
			<body className="flex min-h-full flex-col bg-background font-sans antialiased">
				<AuthProvider initialUser={user}>
					<SiteNav />
					<main className="flex-1">{children}</main>
					<SiteFooter />
					<Toaster richColors position="top-center" />
				</AuthProvider>
			</body>
		</html>
	);
}
