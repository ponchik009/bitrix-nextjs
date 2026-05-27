<?php

return [
	'routing' => [
		'value' => [
			'config' => [
				'api.php',
			],
		],
		'readonly' => false,
	],
	'bitrixnext_api' => [
		'value' => [
			// Секрет для HS256 JWT. В проде задайте через BITRIXNEXT_JWT_SECRET в окружении PHP.
			'jwt_secret' => '',
			'jwt_access_ttl' => 900,
			'jwt_refresh_ttl' => 604800,
			// true — писать в /local/logs/api.log
			'api_debug' => false,
		],
		'readonly' => false,
	],
];
