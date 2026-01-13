<?php
header('Content-Type: application/json');

$code = $_GET['code'] ?? '';

$validFile = 'data/valid_qr.json';
$usedFile  = 'data/used_qr.json';

$validQR = json_decode(file_get_contents($validFile), true);
$usedQR  = json_decode(file_get_contents($usedFile), true);

if (!$code) {
  echo json_encode(["status" => "invalid"]);
  exit;
}

// ❌ Already used
if (in_array($code, $usedQR)) {
  echo json_encode(["status" => "used"]);
  exit;
}

// ❌ Not valid
if (!in_array($code, $validQR)) {
  echo json_encode(["status" => "invalid"]);
  exit;
}

// ✅ First time valid
// remove from valid
$validQR = array_values(array_diff($validQR, [$code]));

// add to used
$usedQR[] = $code;

// save files
file_put_contents($validFile, json_encode($validQR, JSON_PRETTY_PRINT));
file_put_contents($usedFile, json_encode($usedQR, JSON_PRETTY_PRINT));

echo json_encode(["status" => "valid"]);
