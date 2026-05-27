<?php

use Bitrix\Main\Application;
use Bitrix\Main\Localization\Loc;
use Bitrix\Main\ModuleManager;

if (class_exists('bitrixnext_api')) {
	return;
}

Loc::loadMessages(__FILE__);

class bitrixnext_api extends CModule
{
	public $MODULE_ID = 'bitrixnext.api';
	public $MODULE_VERSION;
	public $MODULE_VERSION_DATE;
	public $MODULE_NAME;
	public $MODULE_DESCRIPTION;
	public $MODULE_GROUP_RIGHTS = 'N';

	public function __construct()
	{
		$arModuleVersion = [];
		include __DIR__ . '/version.php';
		$this->MODULE_VERSION = $arModuleVersion['VERSION'];
		$this->MODULE_VERSION_DATE = $arModuleVersion['VERSION_DATE'];
		$this->MODULE_NAME = Loc::getMessage('BITRIXNEXT_API_MODULE_NAME') ?: 'BitrixNext: API (D7)';
		$this->MODULE_DESCRIPTION = Loc::getMessage('BITRIXNEXT_API_MODULE_DESC') ?: 'Публичные D7-маршруты для headless / Next.js.';
	}

	public function DoInstall()
	{
		$this->installDB();
		ModuleManager::registerModule($this->MODULE_ID);
		return true;
	}

	public function DoUninstall()
	{
		$this->uninstallDB();
		ModuleManager::unRegisterModule($this->MODULE_ID);
		return true;
	}

	public function DoUpdate()
	{
		$fromVersion = (string)ModuleManager::getVersion($this->MODULE_ID);
		$this->installDB();
		$this->runVersionUpdates($fromVersion, $this->MODULE_VERSION);
		return true;
	}

	public function installDB(): void
	{
		$this->executeSqlBatch(__DIR__ . '/db/mysql/install.sql');
	}

	public function uninstallDB(): void
	{
		$path = __DIR__ . '/db/mysql/uninstall.sql';
		if (is_readable($path)) {
			$this->executeSqlBatch($path);
		}
	}

	/**
	 * Инкрементальные миграции: install/db/mysql/updates/{version}.sql
	 * Выполняются при обновлении, если версия в БД меньше имени файла.
	 */
	private function runVersionUpdates(string $fromVersion, string $toVersion): void
	{
		$dir = __DIR__ . '/db/mysql/updates';
		if (!is_dir($dir)) {
			return;
		}
		$files = glob($dir . '/*.sql') ?: [];
		sort($files, SORT_NATURAL);
		foreach ($files as $file) {
			$ver = basename($file, '.sql');
			if (version_compare($fromVersion, $ver, '<') && version_compare($ver, $toVersion, '<=')) {
				$this->executeSqlBatch($file);
			}
		}
	}

	private function executeSqlBatch(string $absolutePath): void
	{
		$sql = (string)file_get_contents($absolutePath);
		$sql = str_replace(["\r\n", "\r"], "\n", $sql);
		$parts = preg_split('/;\s*\n/', trim($sql));
		$connection = Application::getConnection();
		foreach ($parts as $statement) {
			$statement = trim($statement);
			if ($statement === '' || strncmp($statement, '--', 2) === 0) {
				continue;
			}
			$connection->queryExecute($statement);
		}
	}
}
