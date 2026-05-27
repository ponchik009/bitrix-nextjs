'use client';

import { LogOut, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/auth/auth-provider';
import { apiFetch, isApiError } from '@/lib/api/client';
import type { User as UserType } from '@/lib/api/types';

export function UserMenu({ user }: { user: UserType }) {
	const router = useRouter();
	const { refresh } = useAuth();
	const initials =
		user.name?.slice(0, 2).toUpperCase() ||
		user.login.slice(0, 2).toUpperCase();

	async function logout() {
		const { data, status } = await apiFetch('/auth/logout', {
			method: 'POST',
			body: '{}',
		});
		if (status >= 400 && isApiError(data)) {
			toast.error(data.error);
			return;
		}
		toast.success('Вы вышли из аккаунта');
		await refresh();
		router.push('/');
		router.refresh();
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				className="ml-1 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
				render={
					<Button variant="ghost" size="icon" type="button">
						<Avatar className="size-8">
							<AvatarFallback className="text-xs">{initials}</AvatarFallback>
						</Avatar>
						<span className="sr-only">Меню пользователя</span>
					</Button>
				}
			/>
			<DropdownMenuContent align="end" className="w-56">
				<DropdownMenuGroup>
					<DropdownMenuLabel className="font-normal">
						<p className="font-medium">{user.name || user.login}</p>
						<p className="text-xs text-muted-foreground">{user.email}</p>
					</DropdownMenuLabel>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					<DropdownMenuItem onClick={() => router.push('/articles/mine')}>
						<User className="mr-2 size-4" />
						Мои статьи
					</DropdownMenuItem>
					<DropdownMenuItem
						onClick={logout}
						variant="destructive"
					>
						<LogOut className="mr-2 size-4" />
						Выйти
					</DropdownMenuItem>
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
