/* eslint-disable @typescript-eslint/no-explicit-any */

type ToolConfig = { data?: Record<string, unknown> };

function makeToolbox(title: string) {
	return {
		title,
		icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>`,
	};
}

export class StepperTool {
	private data: { steps: { title: string; text: string }[] };
	private root: HTMLElement | null = null;

	static get toolbox() {
		return makeToolbox('Степпер');
	}

	constructor({ data }: ToolConfig) {
		const steps = Array.isArray(data?.steps) ? data.steps : [];
		this.data = {
			steps:
				steps.length > 0
					? (steps as { title: string; text: string }[])
					: [{ title: 'Шаг 1', text: '' }],
		};
	}

	render() {
		this.root = document.createElement('div');
		this.root.className =
			'editor-custom-block editor-stepper-tool space-y-3 rounded-lg border border-dashed border-border p-4';
		this.paint();
		return this.root;
	}

	private paint() {
		if (!this.root) return;
		this.root.innerHTML = '';
		this.data.steps.forEach((step, index) => {
			const row = document.createElement('div');
			row.className = 'space-y-1 rounded-md bg-muted/30 p-3';
			const title = document.createElement('div');
			title.className = 'text-sm font-semibold outline-none';
			title.contentEditable = 'true';
			title.dataset.field = 'title';
			title.innerText = step.title || `Шаг ${index + 1}`;
			const text = document.createElement('div');
			text.className = 'text-sm text-muted-foreground outline-none';
			text.contentEditable = 'true';
			text.dataset.field = 'text';
			text.innerText = step.text || '';
			row.append(title, text);
			this.root?.append(row);
		});
		const add = document.createElement('button');
		add.type = 'button';
		add.className = 'text-xs text-primary hover:underline';
		add.textContent = '+ Добавить шаг';
		add.onclick = () => {
			this.data.steps.push({ title: `Шаг ${this.data.steps.length + 1}`, text: '' });
			this.paint();
		};
		this.root.append(add);
	}

	save() {
		if (!this.root) return this.data;
		const steps: { title: string; text: string }[] = [];
		this.root.querySelectorAll(':scope > div').forEach((row, i) => {
			const titleEl = row.querySelector('[data-field="title"]') as HTMLElement | null;
			const textEl = row.querySelector('[data-field="text"]') as HTMLElement | null;
			steps.push({
				title: titleEl?.innerText.trim() || `Шаг ${i + 1}`,
				text: textEl?.innerText.trim() || '',
			});
		});
		return { steps };
	}
}

export class TabsTool {
	private data: { tabs: { label: string; content: string }[] };
	private root: HTMLElement | null = null;
	private activeIndex = 0;

	static get toolbox() {
		return makeToolbox('Табы');
	}

	constructor({ data }: ToolConfig) {
		const tabs = Array.isArray(data?.tabs) ? data.tabs : [];
		this.data = {
			tabs:
				tabs.length > 0
					? (tabs as { label: string; content: string }[]).map((t) => ({
							label: String(t.label ?? ''),
							content: String(t.content ?? ''),
						}))
					: [{ label: 'Вкладка 1', content: '' }],
		};
		this.activeIndex = Math.min(this.activeIndex, this.data.tabs.length - 1);
	}

	render() {
		this.root = document.createElement('div');
		this.root.className =
			'editor-custom-block editor-tabs-tool rounded-lg border border-dashed border-border p-4';
		this.paint();
		return this.root;
	}

	private syncFromDom() {
		if (!this.root) return;
		const contentEl = this.root.querySelector('[data-tabs-content]') as HTMLElement | null;
		const labelInput = this.root.querySelector('[data-tabs-label]') as HTMLInputElement | null;
		const tab = this.data.tabs[this.activeIndex];
		if (!tab) return;
		if (contentEl) {
			tab.content = contentEl.innerText ?? '';
		}
		if (labelInput) {
			tab.label = labelInput.value.trim() || `Вкладка ${this.activeIndex + 1}`;
			const btn = this.root.querySelector(
				`button[data-tab-index="${this.activeIndex}"]`,
			) as HTMLButtonElement | null;
			if (btn) {
				btn.textContent = tab.label;
			}
		}
	}

	private selectTab(index: number) {
		this.syncFromDom();
		this.activeIndex = Math.max(0, Math.min(index, this.data.tabs.length - 1));
		this.paint();
	}

	private paint() {
		if (!this.root) return;
		this.root.innerHTML = '';

		const bar = document.createElement('div');
		bar.className =
			'editor-tabs-tool__bar mb-3 flex flex-wrap items-center gap-1 border-b border-border pb-2';

		this.data.tabs.forEach((tab, index) => {
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.dataset.tabIndex = String(index);
			btn.className =
				index === this.activeIndex
					? 'rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground'
					: 'rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground';
			btn.textContent = tab.label?.trim() || `Вкладка ${index + 1}`;
			btn.onclick = () => this.selectTab(index);
			bar.append(btn);
		});

		const addTab = document.createElement('button');
		addTab.type = 'button';
		addTab.className = 'ml-1 rounded-md px-2 py-1 text-xs text-primary hover:underline';
		addTab.textContent = '+ вкладка';
		addTab.onclick = () => {
			this.syncFromDom();
			this.data.tabs.push({
				label: `Вкладка ${this.data.tabs.length + 1}`,
				content: '',
			});
			this.activeIndex = this.data.tabs.length - 1;
			this.paint();
		};
		bar.append(addTab);

		const labelWrap = document.createElement('div');
		labelWrap.className = 'mb-2';
		const labelInput = document.createElement('input');
		labelInput.type = 'text';
		labelInput.dataset.tabsLabel = '';
		labelInput.className =
			'w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50';
		labelInput.placeholder = 'Заголовок активной вкладки';
		const current = this.data.tabs[this.activeIndex];
		labelInput.value = current?.label ?? '';
		labelInput.oninput = () => {
			const t = this.data.tabs[this.activeIndex];
			if (!t) return;
			t.label = labelInput.value;
			const b = this.root?.querySelector(
				`button[data-tab-index="${this.activeIndex}"]`,
			) as HTMLButtonElement | null;
			if (b) {
				b.textContent = t.label.trim() || `Вкладка ${this.activeIndex + 1}`;
			}
		};
		labelWrap.append(labelInput);

		const content = document.createElement('div');
		content.dataset.tabsContent = '';
		content.contentEditable = 'true';
		content.className =
			'min-h-24 rounded-md bg-muted/30 p-3 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring/40';
		content.innerText = current?.content ?? '';

		this.root.append(bar, labelWrap, content);
	}

	save() {
		this.syncFromDom();
		return {
			tabs: this.data.tabs.map((t) => ({
				label: t.label.trim() || 'Вкладка',
				content: t.content ?? '',
			})),
		};
	}
}

export class AccordionTool {
	private data: { items: { title: string; content: string }[] };
	private root: HTMLElement | null = null;

	static get toolbox() {
		return makeToolbox('Аккордеон');
	}

	constructor({ data }: ToolConfig) {
		const items = Array.isArray(data?.items) ? data.items : [];
		this.data = {
			items:
				items.length > 0
					? (items as { title: string; content: string }[])
					: [{ title: 'Раздел 1', content: '' }],
		};
	}

	render() {
		this.root = document.createElement('div');
		this.root.className =
			'editor-custom-block space-y-2 rounded-lg border border-dashed border-border p-4';
		this.paint();
		return this.root;
	}

	private paint() {
		if (!this.root) return;
		this.root.innerHTML = '';
		this.data.items.forEach((item, index) => {
			const row = document.createElement('div');
			row.className = 'space-y-1 rounded-md bg-muted/30 p-3';
			const title = document.createElement('div');
			title.className = 'text-sm font-semibold outline-none';
			title.contentEditable = 'true';
			title.dataset.field = 'title';
			title.innerText = item.title || `Раздел ${index + 1}`;
			const content = document.createElement('div');
			content.className = 'text-sm outline-none';
			content.contentEditable = 'true';
			content.dataset.field = 'content';
			content.innerText = item.content || '';
			row.append(title, content);
			this.root?.append(row);
		});
		const add = document.createElement('button');
		add.type = 'button';
		add.className = 'text-xs text-primary hover:underline';
		add.textContent = '+ Добавить раздел';
		add.onclick = () => {
			this.data.items.push({ title: `Раздел ${this.data.items.length + 1}`, content: '' });
			this.paint();
		};
		this.root.append(add);
	}

	save() {
		if (!this.root) return this.data;
		const items: { title: string; content: string }[] = [];
		this.root.querySelectorAll(':scope > div').forEach((row, i) => {
			const titleEl = row.querySelector('[data-field="title"]') as HTMLElement | null;
			const contentEl = row.querySelector('[data-field="content"]') as HTMLElement | null;
			items.push({
				title: titleEl?.innerText.trim() || `Раздел ${i + 1}`,
				content: contentEl?.innerText.trim() || '',
			});
		});
		return { items };
	}
}
