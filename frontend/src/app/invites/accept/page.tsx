import { Suspense } from 'react';
import { AcceptInviteForm } from '@/components/invites/accept-invite-form';

export const metadata = { title: 'Приглашение в группу' };

export default function AcceptInvitePage() {
	return (
		<div className="flex flex-1 items-center justify-center px-4 py-12">
			<Suspense fallback={<p className="text-muted-foreground">Загрузка…</p>}>
				<AcceptInviteForm />
			</Suspense>
		</div>
	);
}
