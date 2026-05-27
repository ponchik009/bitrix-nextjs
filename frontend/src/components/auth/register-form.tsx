'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/components/auth/auth-provider';
import { extractAuthUser, isAuthSuccess } from '@/lib/api/auth-response';
import { apiFetch, apiErrorCode, isApiError } from '@/lib/api/client';
import { formatApiError } from '@/lib/api/errors';

export function RegisterForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const { refresh } = useAuth();
	const from = searchParams.get('from') ?? '/articles/mine';
	const [login, setLogin] = useState('');
	const [email, setEmail] = useState('');
	const [name, setName] = useState('');
	const [password, setPassword] = useState('');
	const [loading, setLoading] = useState(false);

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		setLoading(true);
		try {
			const { data, status } = await apiFetch<Record<string, unknown>>('/auth/register', {
				method: 'POST',
				body: JSON.stringify({ login, email, password, name: name || undefined }),
			});
			if (status >= 400 || isApiError(data)) {
				toast.error(formatApiError(apiErrorCode(data)));
				return;
			}
			if (!isAuthSuccess(data)) {
				toast.error('Ошибка регистрации');
				return;
			}
			const user = extractAuthUser(data);
			toast.success(user ? `Аккаунт создан, ${user.login}` : 'Аккаунт создан');
			await refresh();
			router.push(from);
			router.refresh();
		} catch {
			toast.error('Сервер недоступен');
		} finally {
			setLoading(false);
		}
	}

	return (
		<Card className="w-full max-w-md shadow-md">
			<CardHeader className="border-b border-border/60 pb-4">
				<CardTitle className="text-xl">Регистрация</CardTitle>
				<CardDescription>Создайте аккаунт для публикаций</CardDescription>
			</CardHeader>
			<form onSubmit={onSubmit} className="flex flex-col">
				<CardContent className="space-y-4 pt-6">
					<div className="space-y-2">
						<Label htmlFor="login">Логин</Label>
						<Input id="login" required value={login} onChange={(e) => setLogin(e.target.value)} />
					</div>
					<div className="space-y-2">
						<Label htmlFor="email">Email</Label>
						<Input
							id="email"
							type="email"
							required
							value={email}
							onChange={(e) => setEmail(e.target.value)}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="name">Имя (необязательно)</Label>
						<Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
					</div>
					<div className="space-y-2">
						<Label htmlFor="password">Пароль</Label>
						<Input
							id="password"
							type="password"
							required
							minLength={6}
							value={password}
							onChange={(e) => setPassword(e.target.value)}
						/>
					</div>
					<Button type="submit" className="mt-2 w-full" disabled={loading}>
						{loading ? 'Создание…' : 'Зарегистрироваться'}
					</Button>
					<p className="text-center text-sm text-muted-foreground">
						Уже есть аккаунт?{' '}
						<Link
							href={
								from && from !== '/articles/mine'
									? `/login?from=${encodeURIComponent(from)}`
									: '/login'
							}
							className="font-medium text-primary underline-offset-4 hover:underline"
						>
							Войти
						</Link>
					</p>
				</CardContent>
			</form>
		</Card>
	);
}
