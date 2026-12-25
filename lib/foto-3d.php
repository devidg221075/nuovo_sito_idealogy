<?php
// La foto di quello che è stato costruito, da mettere nell'email per Idealogy e nel pannello. La prepara la pagina ed è sempre un JPEG 960×600:
// tutto il resto si scarta senza avvisare, la richiesta parte lo stesso. Si ridisegna da capo, così passa solo l'immagine.
function foto_3d(): string
{
    $f = $_FILES['foto'] ?? null;
    if (!is_array($f) || ($f['error'] ?? 1) !== UPLOAD_ERR_OK || !is_string($f['tmp_name'] ?? null) || !is_uploaded_file($f['tmp_name']) || filesize($f['tmp_name']) > 400000) {
        return '';
    }
    $misure = @getimagesize($f['tmp_name']);
    if (!$misure || $misure[0] !== 960 || $misure[1] !== 600 || $misure[2] !== IMAGETYPE_JPEG || !function_exists('imagecreatefromjpeg')) {
        return '';
    }
    $foto = @imagecreatefromjpeg($f['tmp_name']);
    if (!$foto) {
        return '';
    }
    ob_start();
    imagejpeg($foto, null, 84);
    return (string) ob_get_clean();
}
