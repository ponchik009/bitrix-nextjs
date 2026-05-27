<?

use Bitrix\Main\Web\Json;

function vd(mixed $data) {
    echo '<script>console.log(' . Json::encode($data) . ');</script>';
}

?>