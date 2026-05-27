import type { ReactNode } from 'react';
import type { OutputData } from '@editorjs/editorjs';
import { ArticleTabsReader } from '@/components/article/article-tabs-reader';

export type EditorBlock = {
	type: string;
	data: Record<string, unknown>;
};

const HEADING_CLASS: Record<number, string> = {
	1: 'article-heading article-heading--1',
	2: 'article-heading article-heading--2',
	3: 'article-heading article-heading--3',
	4: 'article-heading article-heading--4',
};

export function parseEditorInitialData(raw: string): OutputData | undefined {
	if (!raw?.trim()) {
		return undefined;
	}
	try {
		const parsed = JSON.parse(raw) as Record<string, unknown>;
		if (Array.isArray(parsed.blocks)) {
			return parsed as unknown as OutputData;
		}
		if (parsed.type === 'doc' && Array.isArray(parsed.content)) {
			const blocks = (parsed.content as Array<{ text?: string }>)
				.filter((b) => b?.text)
				.map((b) => ({
					type: 'paragraph',
					data: { text: String(b.text) },
				}));
			return { blocks };
		}
	} catch {
		/* legacy plain text */
	}
	return {
		blocks: [{ type: 'paragraph', data: { text: raw } }],
	};
}

function normalizeListItems(data: Record<string, unknown>): string[] {
	const raw = data.items;
	if (!Array.isArray(raw)) {
		return [];
	}
	return raw.map((item) => {
		if (typeof item === 'string') {
			return item;
		}
		if (item && typeof item === 'object' && 'content' in item) {
			return String((item as { content?: string }).content ?? '');
		}
		return String(item ?? '');
	});
}

export function renderArticleContent(raw: string): ReactNode {
	const nodes: ReactNode[] = [];
	let parsed: Record<string, unknown>;
	try {
		parsed = JSON.parse(raw) as Record<string, unknown>;
	} catch {
		return <p className="article-paragraph whitespace-pre-wrap">{raw}</p>;
	}

	if (Array.isArray(parsed.blocks)) {
		(parsed.blocks as EditorBlock[]).forEach((block, i) => {
			const key = `b-${i}`;
			switch (block.type) {
				case 'header': {
					const level = Math.min(4, Math.max(1, Number(block.data.level ?? 2)));
					const text = String(block.data.text ?? '');
					const Tag = (`h${level}` as 'h1' | 'h2' | 'h3' | 'h4');
					nodes.push(
						<Tag key={key} className={HEADING_CLASS[level]}>
							{text}
						</Tag>,
					);
					break;
				}
				case 'paragraph':
					nodes.push(
						<p key={key} className="article-paragraph">
							{String(block.data.text ?? '')}
						</p>,
					);
					break;
				case 'list': {
					const items = normalizeListItems(block.data);
					const ordered = block.data.style === 'ordered';
					const List = ordered ? 'ol' : 'ul';
					nodes.push(
						<List
							key={key}
							className={
								ordered
									? 'article-list article-list--ordered'
									: 'article-list article-list--bullet'
							}
						>
							{items.map((item, j) => (
								<li key={`${key}-${j}`}>{item}</li>
							))}
						</List>,
					);
					break;
				}
				case 'quote':
					nodes.push(
						<blockquote key={key} className="article-quote">
							<p className="article-quote__text">{String(block.data.text ?? '')}</p>
							{block.data.caption ? (
								<footer className="article-quote__caption">
									— {String(block.data.caption)}
								</footer>
							) : null}
						</blockquote>,
					);
					break;
				case 'delimiter':
					nodes.push(<hr key={key} className="article-delimiter" />);
					break;
				case 'code':
					nodes.push(
						<pre key={key} className="article-code overflow-x-auto rounded-lg bg-muted p-4 text-sm">
							<code>{String(block.data.code ?? '')}</code>
						</pre>,
					);
					break;
				case 'table': {
					const content = block.data.content as string[][] | undefined;
					if (!Array.isArray(content) || content.length === 0) break;
					nodes.push(
						<div key={key} className="article-table-wrap overflow-x-auto">
							<table className="article-table w-full border-collapse text-sm">
								<tbody>
									{content.map((row, ri) => (
										<tr key={`${key}-r-${ri}`}>
											{row.map((cell, ci) => (
												<td key={`${key}-c-${ci}`} className="border border-border px-3 py-2">
													{cell}
												</td>
											))}
										</tr>
									))}
								</tbody>
							</table>
						</div>,
					);
					break;
				}
				case 'stepper': {
					const steps = Array.isArray(block.data.steps)
						? (block.data.steps as { title?: string; text?: string }[])
						: [];
					nodes.push(
						<ol key={key} className="article-stepper my-6 space-y-4 border-l-2 border-primary/40 pl-6">
							{steps.map((step, si) => (
								<li key={`${key}-s-${si}`}>
									<p className="font-semibold">{String(step.title ?? '')}</p>
									{step.text ? (
										<p className="mt-1 text-muted-foreground">{String(step.text)}</p>
									) : null}
								</li>
							))}
						</ol>,
					);
					break;
				}
				case 'tabs': {
					const tabs = Array.isArray(block.data.tabs)
						? (block.data.tabs as { label?: string; content?: string }[])
						: [];
					nodes.push(<ArticleTabsReader key={key} tabs={tabs} />);
					break;
				}
				case 'accordion': {
					const items = Array.isArray(block.data.items)
						? (block.data.items as { title?: string; content?: string }[])
						: [];
					nodes.push(
						<div key={key} className="article-accordion my-6 space-y-2">
							{items.map((item, ai) => (
								<details
									key={`${key}-a-${ai}`}
									className="rounded-lg border border-border/80 bg-muted/20 px-4 py-3"
								>
									<summary className="cursor-pointer font-medium">
										{String(item.title ?? '')}
									</summary>
									<p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
										{String(item.content ?? '')}
									</p>
								</details>
							))}
						</div>,
					);
					break;
				}
				default:
					break;
			}
		});
		return <div className="article-body">{nodes}</div>;
	}

	if (parsed.type === 'doc' && Array.isArray(parsed.content)) {
		(parsed.content as Array<{ text?: string }>).forEach((block, i) => {
			if (block?.text) {
				nodes.push(
					<p key={i} className="article-paragraph">
						{String(block.text)}
					</p>,
				);
			}
		});
		return <div className="article-body">{nodes}</div>;
	}

	return (
		<pre className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
			{JSON.stringify(parsed, null, 2)}
		</pre>
	);
}
