import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/login-form';

export const metadata = { title: 'Вход' };

export default function LoginPage() {
	return (
		<div className="flex flex-1 items-center justify-center px-4 py-12">
			<Suspense fallback={<p className="text-muted-foreground">Загрузка…</p>}>
				<LoginForm />
			</Suspense>
		</div>
	);
}
