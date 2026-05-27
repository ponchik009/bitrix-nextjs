'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

type TabItem = { label?: string; content?: string };

export function ArticleTabsReader({ tabs }: { tabs: TabItem[] }) {
	const list = tabs.length > 0 ? tabs : [{ label: 'Вкладка 1', content: '' }];
	const [active, setActive] = useState(0);
	const index = Math.min(Math.max(0, active), list.length - 1);

	return (
		<div className="article-tabs my-6 overflow-hidden rounded-lg border border-border/80">
			<div
				className="flex flex-wrap gap-1 border-b border-border/80 bg-muted/25 p-2"
				role="tablist"
			>
				{list.map((tab, ti) => (
					<button
						key={ti}
						type="button"
						role="tab"
						aria-selected={ti === index}
						className={cn(
							'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
							ti === index
								? 'bg-background text-foreground shadow-sm'
								: 'text-muted-foreground hover:bg-background/60 hover:text-foreground',
						)}
						onClick={() => setActive(ti)}
					>
						{String(tab.label ?? `Вкладка ${ti + 1}`)}
					</button>
				))}
			</div>
			<div
				role="tabpanel"
				className="bg-background p-4 text-sm leading-relaxed whitespace-pre-wrap text-foreground"
			>
				{String(list[index]?.content ?? '')}
			</div>
		</div>
	);
}
