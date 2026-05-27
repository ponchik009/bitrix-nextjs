import Link from 'next/link';
import { bitrixFetch } from '@/lib/bitrix/client';
import { normalizeBitrixJson } from '@/lib/bitrix/normalize';

async function fetchStatus(): Promise<string | null> {
	try {
		const { response, data } = await bitrixFetch('/status', { revalidate: 30 });
		const payload = normalizeBitrixJson(data);
		if (!response.ok || payload.ok !== true) {
			return null;
		}
		return String(payload.status ?? payload.message ?? 'ok');
	} catch {
		return null;
	}
}

export async function SiteFooter() {
	const status = await fetchStatus();

	return (
		<footer className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
			<p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
				<span>BitrixNext</span>
				{status ? (
					<span>
						API: <span className="text-foreground/80">{status}</span>
					</span>
				) : null}
				<Link href="/taxonomy" className="underline-offset-4 hover:text-foreground hover:underline">
					Категории и теги
				</Link>
			</p>
		</footer>
	);
}
