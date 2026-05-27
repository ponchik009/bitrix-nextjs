'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { useAuth } from '@/components/auth/auth-provider';
import { AuthRequiredDialog } from '@/components/auth-required-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { apiFetch, apiErrorCode, isApiError } from '@/lib/api/client';
import { formatApiError } from '@/lib/api/errors';

export function AcceptInviteForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const { user, loading: authLoading, refresh } = useAuth();
	const tokenFromUrl = searchParams.get('token') ?? '';
	const [token, setToken] = useState(tokenFromUrl);
	const [loading, setLoading] = useState(false);
	const [authOpen, setAuthOpen] = useState(false);
	const autoTried = useRef(false);

	const returnTo = token.trim()
		? `/invites/accept?token=${encodeURIComponent(token.trim())}`
		: '/invites/accept';

	const acceptInvite = useCallback(
		async (value: string) => {
			setLoading(true);
			const { data, status } = await apiFetch<Record<string, unknown>>('/invites/accept', {
				method: 'POST',
				body: JSON.stringify({ token: value }),
			});
			setLoading(false);
			if (status === 401 || apiErrorCode(data) === 'AUTH_REQUIRED') {
				setAuthOpen(true);
				return;
			}
			if (status >= 400 || isApiError(data)) {
				toast.error(formatApiError(apiErrorCode(data)));
				return;
			}
			toast.success('Вы вступили в группу');
			await refresh();
			router.push('/groups');
			router.refresh();
		},
		[refresh, router],
	);

	useEffect(() => {
		if (authLoading || !user || !tokenFromUrl.trim() || autoTried.current) {
			return;
		}
		autoTried.current = true;
		void acceptInvite(tokenFromUrl.trim());
	}, [authLoading, user, tokenFromUrl, acceptInvite]);

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		const value = token.trim();
		if (!value) {
			toast.error('Укажите токен приглашения');
			return;
		}
		if (!user) {
			setAuthOpen(true);
			return;
		}
		await acceptInvite(value);
	}

	return (
		<>
			<AuthRequiredDialog
				open={authOpen}
				onClose={() => setAuthOpen(false)}
				returnTo={returnTo}
				title="Войдите, чтобы принять приглашение"
				description="После входа или регистрации вы вернётесь на этот экран."
			/>
			<Card className="w-full max-w-md shadow-md">
				<CardHeader>
					<CardTitle>Приглашение в группу</CardTitle>
					<CardDescription>
						{user
							? 'Подтвердите вступление в группу'
							: 'Откройте ссылку приглашения или вставьте токен'}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<form onSubmit={onSubmit} className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="token">Токен</Label>
							<Input
								id="token"
								required
								value={token}
								onChange={(e) => setToken(e.target.value)}
								className="font-mono text-sm"
							/>
						</div>
						<Button type="submit" className="w-full" disabled={loading || authLoading}>
							{loading ? 'Принимаем…' : 'Принять приглашение'}
						</Button>
					</form>
					{!user && !authLoading ? (
						<p className="text-center text-sm text-muted-foreground">
							Для принятия приглашения потребуется аккаунт — откроется окно входа.
						</p>
					) : null}
				</CardContent>
			</Card>
		</>
	);
}
