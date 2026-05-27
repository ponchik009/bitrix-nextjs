'use client';

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
	type ReactNode,
} from 'react';
import { extractAuthUser, isAuthSuccess } from '@/lib/api/auth-response';
import { apiFetch } from '@/lib/api/client';
import type { User } from '@/lib/api/types';

type AuthContextValue = {
	user: User | null;
	loading: boolean;
	refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type Props = {
	initialUser: User | null;
	children: ReactNode;
};

export function AuthProvider({ initialUser, children }: Props) {
	const [user, setUser] = useState<User | null>(initialUser);
	const [loading, setLoading] = useState(false);

	const refresh = useCallback(async () => {
		setLoading(true);
		const { data, status } = await apiFetch<Record<string, unknown>>('/auth/me');
		setLoading(false);
		if (status >= 400 || !isAuthSuccess(data)) {
			setUser(null);
			return;
		}
		setUser(extractAuthUser(data));
	}, []);

	useEffect(() => {
		setUser(initialUser);
	}, [initialUser]);

	// Синхронизация только для гостя: при SSR-пользователе не затираем шапку
	// неудачным client /auth/me (прокси/кэш), refresh вызывается после login/logout.
	useEffect(() => {
		if (initialUser === null) {
			void refresh();
		}
	}, [initialUser, refresh]);

	const value = useMemo(
		() => ({ user, loading, refresh }),
		[user, loading, refresh],
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
	const ctx = useContext(AuthContext);
	if (!ctx) {
		throw new Error('useAuth must be used within AuthProvider');
	}
	return ctx;
}
