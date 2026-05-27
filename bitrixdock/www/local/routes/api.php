<?php

use Bitrix\Main\Loader;
use Bitrix\Main\ModuleManager;
use Bitrix\Main\Routing\RoutingConfigurator;

$apiLib = (string)($_SERVER['DOCUMENT_ROOT'] ?? '') . '/local/modules/bitrixnext.api/lib';
if (ModuleManager::isModuleInstalled('bitrixnext.api')) {
	Loader::includeModule('bitrixnext.api');
} elseif (is_dir($apiLib)) {
	Loader::registerNamespace('Bitrixnext\Api', $apiLib);
}

return static function (RoutingConfigurator $routes): void {
	$routes->prefix('api')->group(
		static function (RoutingConfigurator $routes): void {
			$routes->prefix('v1')->group(
				static function (RoutingConfigurator $routes): void {
					$routes->get('status', [\Bitrixnext\Api\Controller\Status::class, 'view']);

					$routes->post('auth/login', [\Bitrixnext\Api\Controller\Auth::class, 'login']);
					$routes->post('auth/register', [\Bitrixnext\Api\Controller\Auth::class, 'register']);
					$routes->post('auth/refresh', [\Bitrixnext\Api\Controller\Auth::class, 'refresh']);
					$routes->post('auth/logout', [\Bitrixnext\Api\Controller\Auth::class, 'logout']);
					$routes->get('auth/me', [\Bitrixnext\Api\Controller\Auth::class, 'me']);

					$routes->get('articles/mine', [\Bitrixnext\Api\Controller\Articles::class, 'mine']);
					$routes->get('articles/by-slug/{slug}', [\Bitrixnext\Api\Controller\Articles::class, 'viewBySlug']);
					$routes->get('articles/{id}/versions/{version}', [\Bitrixnext\Api\Controller\Articles::class, 'versionView']);
					$routes->get('articles/{id}/versions', [\Bitrixnext\Api\Controller\Articles::class, 'versions']);
					$routes->post('articles/{id}/move-to-group', [\Bitrixnext\Api\Controller\Articles::class, 'moveToGroup']);
					$routes->post('articles/{id}/remove', [\Bitrixnext\Api\Controller\Articles::class, 'remove']);
					$routes->get('articles/{id}/comments', [\Bitrixnext\Api\Controller\Comments::class, 'index']);
					$routes->post('articles/{id}/comments', [\Bitrixnext\Api\Controller\Comments::class, 'add']);
					$routes->post('articles/{id}/likes', [\Bitrixnext\Api\Controller\Likes::class, 'setArticle']);
					$routes->get('articles/{id}', [\Bitrixnext\Api\Controller\Articles::class, 'view']);
					$routes->post('articles/{id}', [\Bitrixnext\Api\Controller\Articles::class, 'update']);
					$routes->get('articles', [\Bitrixnext\Api\Controller\Articles::class, 'index']);
					$routes->post('articles', [\Bitrixnext\Api\Controller\Articles::class, 'add']);

					$routes->post('comments/{commentId}/likes', [\Bitrixnext\Api\Controller\Likes::class, 'setComment']);

					$routes->get('groups/{groupId}/articles', [\Bitrixnext\Api\Controller\Groups::class, 'articles']);
					$routes->get('groups/{groupId}', [\Bitrixnext\Api\Controller\Groups::class, 'view']);
					$routes->post('groups/{groupId}/invites', [\Bitrixnext\Api\Controller\Groups::class, 'createInvite']);
					$routes->get('groups', [\Bitrixnext\Api\Controller\Groups::class, 'index']);
					$routes->post('groups', [\Bitrixnext\Api\Controller\Groups::class, 'add']);

					$routes->post('invites/accept', [\Bitrixnext\Api\Controller\Invites::class, 'accept']);

					$routes->get('categories', [\Bitrixnext\Api\Controller\Taxonomy::class, 'categories']);
					$routes->post('categories', [\Bitrixnext\Api\Controller\Taxonomy::class, 'addCategory']);
					$routes->get('tags', [\Bitrixnext\Api\Controller\Taxonomy::class, 'tags']);
					$routes->post('tags', [\Bitrixnext\Api\Controller\Taxonomy::class, 'addTag']);
				}
			);
		}
	);
};
