'use client';

import { useEffect, useRef } from 'react';
import type { OutputData } from '@editorjs/editorjs';
import { cn } from '@/lib/utils';

type Props = {
	initialData?: OutputData;
	holderId?: string;
	className?: string;
	onReady?: (getData: () => Promise<OutputData>) => void;
};

export function BlockEditor({
	initialData,
	holderId = 'article-editor',
	className,
	onReady,
}: Props) {
	const editorRef = useRef<import('@editorjs/editorjs').default | null>(null);
	const holderRef = useRef(holderId);
	const onReadyRef = useRef(onReady);
	onReadyRef.current = onReady;

	useEffect(() => {
		let cancelled = false;

		async function init() {
			const [
				{ default: EditorJS },
				{ default: Header },
				{ default: List },
				{ default: Quote },
				{ default: Table },
				{ default: Code },
				{ StepperTool, TabsTool, AccordionTool },
			] = await Promise.all([
				import('@editorjs/editorjs'),
				import('@editorjs/header'),
				import('@editorjs/list'),
				import('@editorjs/quote'),
				import('@editorjs/table'),
				import('@editorjs/code'),
				import('@/components/editor/tools/custom-blocks'),
			]);

			if (cancelled) {
				return;
			}

			const editor = new EditorJS({
				holder: holderRef.current,
				minHeight: 280,
				placeholder: 'Начните писать статью…',
				data: initialData,
				tools: {
					header: {
						class: Header as never,
						inlineToolbar: false,
						config: {
							levels: [2, 3, 4],
							defaultLevel: 2,
						},
					},
					list: {
						class: List as never,
						inlineToolbar: false,
					},
					quote: {
						class: Quote as never,
						inlineToolbar: false,
					},
					table: {
						class: Table as never,
						inlineToolbar: false,
					},
					code: {
						class: Code as never,
					},
					stepper: {
						class: StepperTool as never,
					},
					tabs: {
						class: TabsTool as never,
					},
					accordion: {
						class: AccordionTool as never,
					},
				},
			});

			await editor.isReady;
			editorRef.current = editor;
			onReadyRef.current?.(() => editor.save());
		}

		void init();

		return () => {
			cancelled = true;
			if (editorRef.current?.destroy) {
				void editorRef.current.destroy();
				editorRef.current = null;
			}
		};
	}, [holderId]);

	return (
		<div
			className={cn(
				'editor-shell min-h-[320px] rounded-lg border border-input bg-card py-3 shadow-xs',
				'[&_.ce-block__content]:max-w-none [&_.ce-toolbar__content]:max-w-none',
				className,
			)}
		>
			<div id={holderRef.current} />
		</div>
	);
}
