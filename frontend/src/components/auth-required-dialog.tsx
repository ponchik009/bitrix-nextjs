'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = {
	open: boolean;
	onClose: () => void;
	returnTo: string;
	title?: string;
	description?: string;
};

export function AuthRequiredDialog({
	open,
	onClose,
	returnTo,
	title = 'Нужен аккаунт',
	description = 'Войдите или зарегистрируйтесь, чтобы продолжить.',
}: Props) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const loginHref = `/login?from=${encodeURIComponent(returnTo)}`;
	const registerHref = `/register?from=${encodeURIComponent(returnTo)}`;

	useEffect(() => {
		const el = dialogRef.current;
		if (!el) {
			return;
		}
		if (open && !el.open) {
			el.showModal();
		}
		if (!open && el.open) {
			el.close();
		}
	}, [open]);

	return (
		<dialog
			ref={dialogRef}
			className="fixed top-1/2 left-1/2 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-background p-0 shadow-xl backdrop:bg-black/50"
			onClose={onClose}
			onClick={(e) => {
				if (e.target === dialogRef.current) {
					onClose();
				}
			}}
		>
			<div className="flex flex-col">
				<div className="relative border-b px-5 pt-5 pb-4 pr-12">
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						className="absolute top-3 right-3"
						onClick={onClose}
						aria-label="Закрыть"
					>
						<X className="size-4" />
					</Button>
					<h2 className="text-lg font-semibold tracking-tight">{title}</h2>
					<p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
				</div>
				<div className="flex flex-col gap-2 border-t bg-muted/20 p-4">
					<Button className="w-full" render={<Link href={loginHref} />}>
						Войти
					</Button>
					<Button
						variant="outline"
						className="w-full border-border bg-background hover:border-border hover:bg-muted hover:text-foreground"
						render={<Link href={registerHref} />}
					>
						Регистрация
					</Button>
				</div>
			</div>
		</dialog>
	);
}
