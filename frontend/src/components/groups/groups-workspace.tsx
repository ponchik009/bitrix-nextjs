'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiFetch, apiErrorCode, isApiError } from '@/lib/api/client';
import { formatApiError } from '@/lib/api/errors';
import type { GroupItem } from '@/lib/api/taxonomy';
import { normalizeBitrixJson, pickNumber } from '@/lib/bitrix/normalize';

type Props = {
	initialGroups: GroupItem[];
};

export function GroupsWorkspace({ initialGroups }: Props) {
	const router = useRouter();
	const [groups] = useState(initialGroups);
	const [showForm, setShowForm] = useState(false);
	const [name, setName] = useState('');
	const [code, setCode] = useState('');
	const [description, setDescription] = useState('');
	const [loading, setLoading] = useState(false);

	async function createGroup(e: React.FormEvent) {
		e.preventDefault();
		setLoading(true);
		const { data, status } = await apiFetch<Record<string, unknown>>('/groups', {
			method: 'POST',
			body: JSON.stringify({
				name: name.trim(),
				code: code.trim(),
				description: description.trim() || undefined,
			}),
		});
		setLoading(false);
		if (status >= 400 || isApiError(data)) {
			toast.error(formatApiError(apiErrorCode(data)));
			return;
		}
		const id = pickNumber(normalizeBitrixJson(data), 'id', 'ID');
		toast.success('Группа создана');
		router.refresh();
		if (id) {
			router.push(`/groups/${id}`);
		}
	}

	return (
		<div className="space-y-8">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Группы</h1>
					<p className="mt-2 text-muted-foreground">
						Совместные пространства для статей и приглашений
					</p>
				</div>
				<Button type="button" onClick={() => setShowForm((v) => !v)}>
					<Plus className="mr-2 size-4" aria-hidden />
					Новая группа
				</Button>
			</div>

			{showForm ? (
				<Card>
					<CardHeader>
						<CardTitle className="text-lg">Создать группу</CardTitle>
					</CardHeader>
					<CardContent>
						<form onSubmit={createGroup} className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="g-name">Название</Label>
								<Input
									id="g-name"
									required
									value={name}
									onChange={(e) => setName(e.target.value)}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="g-code">Код (латиница)</Label>
								<Input
									id="g-code"
									required
									value={code}
									onChange={(e) => setCode(e.target.value)}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="g-desc">Описание</Label>
								<Input
									id="g-desc"
									value={description}
									onChange={(e) => setDescription(e.target.value)}
								/>
							</div>
							<Button type="submit" disabled={loading}>
								{loading ? 'Создание…' : 'Создать'}
							</Button>
						</form>
					</CardContent>
				</Card>
			) : null}

			{groups.length === 0 ? (
				<p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
					Вы не состоите ни в одной группе
				</p>
			) : (
				<ul className="grid gap-4 sm:grid-cols-2">
					{groups.map((g) => (
						<li key={g.id}>
							<Link
								href={`/groups/${g.id}`}
								className="block rounded-xl border bg-card p-5 shadow-sm transition-all hover:border-primary/40 hover:bg-muted/20 hover:shadow-md"
							>
								<div className="flex items-start gap-3">
									<Users className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
									<div>
										<h2 className="font-semibold">{g.name}</h2>
										<p className="mt-1 font-mono text-xs text-muted-foreground">{g.code}</p>
										{g.description ? (
											<p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
												{g.description}
											</p>
										) : null}
									</div>
								</div>
							</Link>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
