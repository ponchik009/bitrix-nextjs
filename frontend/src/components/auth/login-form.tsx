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

export function LoginForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const { refresh } = useAuth();
	const from = searchParams.get('from') ?? '/articles/mine';
	const [login, setLogin] = useState('');
	const [password, setPassword] = useState('');
	const [loading, setLoading] = useState(false);

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		setLoading(true);
		try {
			const { data, status } = await apiFetch<Record<string, unknown>>('/auth/login', {
				method: 'POST',
				body: JSON.stringify({ login, password }),
			});
			if (status >= 400 || isApiError(data)) {
				toast.error(formatApiError(apiErrorCode(data)));
				return;
			}
			if (!isAuthSuccess(data)) {
				toast.error('Не удалось войти');
				return;
			}
			const user = extractAuthUser(data);
			if (!user) {
				toast.error('Вход выполнен, но профиль не получен');
				return;
			}
			toast.success(`Добро пожаловать, ${user.name || user.login}`);
			await refresh();
			router.push(from);
			router.refresh();
		} catch {
			toast.error('Сервер недоступен. Проверьте, что Bitrix и frontend запущены.');
		} finally {
			setLoading(false);
		}
	}

	return (
		<Card className="w-full max-w-md shadow-md">
			<CardHeader className="border-b border-border/60 pb-4">
				<CardTitle className="text-xl">Вход</CardTitle>
				<CardDescription>Войдите, чтобы писать и комментировать</CardDescription>
			</CardHeader>
			<form onSubmit={onSubmit} className="flex flex-col">
				<CardContent className="space-y-5 pt-6">
					<div className="space-y-2">
						<Label htmlFor="login">Логин или email</Label>
						<Input
							id="login"
							name="login"
							autoComplete="username"
							required
							value={login}
							onChange={(e) => setLogin(e.target.value)}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="password">Пароль</Label>
						<Input
							id="password"
							name="password"
							type="password"
							autoComplete="current-password"
							required
							value={password}
							onChange={(e) => setPassword(e.target.value)}
						/>
					</div>
					<Button type="submit" className="mt-2 w-full" disabled={loading}>
						{loading ? 'Вход…' : 'Войти'}
					</Button>
					<p className="text-center text-sm text-muted-foreground">
						Нет аккаунта?{' '}
						<Link
							href={
								from && from !== '/articles/mine'
									? `/register?from=${encodeURIComponent(from)}`
									: '/register'
							}
							className="font-medium text-primary underline-offset-4 hover:underline"
						>
							Зарегистрироваться
						</Link>
					</p>
				</CardContent>
			</form>
		</Card>
	);
}
