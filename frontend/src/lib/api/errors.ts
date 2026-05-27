const MESSAGES: Record<string, string> = {
	INVALID_CREDENTIALS: 'Неверный логин или пароль',
	CAPTCHA_REQUIRED: 'Требуется капча — войдите через админку Bitrix или сбросьте попытки',
	LOGIN_PASSWORD_REQUIRED: 'Укажите логин и пароль',
	TOKEN_ISSUE_FAILED: 'Ошибка выдачи токена — проверьте JWT_SECRET',
	REFRESH_TOKEN_STORAGE_FAILED: 'Не создана таблица refresh-токенов — обновите модуль API',
	REGISTER_FAILED: 'Не удалось зарегистрироваться',
	REGISTER_FIELDS_REQUIRED: 'Заполните все обязательные поля регистрации',
	GROUP_CODE_EXISTS: 'Группа с таким кодом уже существует',
	NAME_CODE_REQUIRED: 'Укажите название и код группы',
	FORBIDDEN: 'Недостаточно прав',
	AUTH_REQUIRED: 'Требуется авторизация',
};

export function formatApiError(code: string): string {
	return MESSAGES[code] ?? code;
}
