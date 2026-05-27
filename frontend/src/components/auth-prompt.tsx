import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { LinkButton } from '@/components/link-button';
import { LogIn, UserPlus } from 'lucide-react';

type Props = {
	title?: string;
	description?: string;
	returnTo?: string;
	className?: string;
};

export function AuthPrompt({
	title = 'Нужен аккаунт',
	description = 'Лайки и комментарии доступны после входа.',
	returnTo,
	className,
}: Props) {
	const loginHref = returnTo
		? `/login?from=${encodeURIComponent(returnTo)}`
		: '/login';
	const registerHref = returnTo
		? `/register?from=${encodeURIComponent(returnTo)}`
		: '/register';

	return (
		<Alert className={className}>
			<AlertTitle>{title}</AlertTitle>
			<AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<span>{description}</span>
				<div className="flex shrink-0 gap-2">
					<LinkButton href={loginHref} variant="outline" size="sm">
						<LogIn className="size-4" aria-hidden />
						Войти
					</LinkButton>
					<LinkButton href={registerHref} size="sm">
						<UserPlus className="size-4" aria-hidden />
						Регистрация
					</LinkButton>
				</div>
			</AlertDescription>
		</Alert>
	);
}
