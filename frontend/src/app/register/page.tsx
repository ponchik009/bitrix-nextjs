import { Suspense } from 'react';
import { RegisterForm } from '@/components/auth/register-form';

export const metadata = { title: 'Регистрация' };

export default function RegisterPage() {
	return (
		<div className="flex flex-1 items-center justify-center px-4 py-12">
			<Suspense fallback={<p className="text-muted-foreground">Загрузка…</p>}>
				<RegisterForm />
			</Suspense>
		</div>
	);
}
