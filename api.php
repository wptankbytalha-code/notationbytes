<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$dataDir = __DIR__ . '/data';
$uploadsDir = __DIR__ . '/uploads';
$projectsFile = $dataDir . '/projects.json';
$leadsFile = $dataDir . '/leads.json';

if (!is_dir($dataDir)) mkdir($dataDir, 0755, true);
if (!is_dir($uploadsDir)) mkdir($uploadsDir, 0755, true);
if (!file_exists($projectsFile)) file_put_contents($projectsFile, '[]');
if (!file_exists($leadsFile)) file_put_contents($leadsFile, '[]');

$ADMIN_USER = 'admin';
$ADMIN_PASS = 'notationbytes2026';
$ADMIN_TOKEN = 'nb-admin-session-2026';

$route = $_GET['route'] ?? '';
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

function readJsonArray($file) {
    $raw = @file_get_contents($file);
    $data = json_decode($raw ?: '[]', true);
    return is_array($data) ? $data : [];
}

function writeJsonArray($file, $arr) {
    file_put_contents($file, json_encode(array_values($arr), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
}

function readBody() {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '{}', true);
    return is_array($data) ? $data : [];
}

function isAuthorized($expectedToken) {
    $headers = function_exists('getallheaders') ? getallheaders() : [];
    $token = $headers['X-Admin-Token'] ?? $headers['x-admin-token'] ?? ($_SERVER['HTTP_X_ADMIN_TOKEN'] ?? '');
    return $token === $expectedToken;
}

if ($route === 'auth' && $method === 'POST') {
    $body = readBody();
    if (($body['username'] ?? '') === $ADMIN_USER && ($body['password'] ?? '') === $ADMIN_PASS) {
        echo json_encode(['ok' => true, 'token' => $ADMIN_TOKEN]);
    } else {
        http_response_code(401);
        echo json_encode(['ok' => false, 'error' => 'Invalid username or password']);
    }
    exit;
}

if ($route === 'projects') {
    if ($method === 'GET') {
        echo json_encode(readJsonArray($projectsFile), JSON_UNESCAPED_SLASHES);
        exit;
    }

    if (!isAuthorized($ADMIN_TOKEN)) {
        http_response_code(401);
        echo json_encode(['ok' => false, 'error' => 'Unauthorized']);
        exit;
    }

    if ($method === 'POST') {
        $body = readBody();
        $title = trim($body['title'] ?? '');
        if ($title === '') {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Project title is required']);
            exit;
        }

        $imagePath = trim($body['imageUrl'] ?? '');
        $b64 = $body['imageBase64'] ?? '';
        if ($b64 !== '' && preg_match('/^data:image\/(jpeg|jpg|png|webp|gif);base64,(.+)$/i', $b64, $m)) {
            $ext = strtolower($m[1]) === 'jpeg' ? 'jpg' : strtolower($m[1]);
            $fileName = 'proj-' . round(microtime(true) * 1000) . '.' . $ext;
            file_put_contents($uploadsDir . '/' . $fileName, base64_decode($m[2]));
            $imagePath = 'uploads/' . $fileName;
        }

        if ($imagePath === '') {
            $imagePath = 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=75';
        }

        $tags = array_values(array_filter(array_map('trim', $body['tags'] ?? [])));
        if (empty($tags)) $tags = ['Web Project'];

        $newProj = [
            'id' => 'proj-' . round(microtime(true) * 1000),
            'title' => $title,
            'tags' => $tags,
            'service' => $body['service'] ?? 'WordPress development (Macro)',
            'description' => trim($body['description'] ?? ''),
            'image' => $imagePath,
            'url' => trim($body['url'] ?? '')
        ];

        $items = readJsonArray($projectsFile);
        array_unshift($items, $newProj);
        writeJsonArray($projectsFile, $items);
        http_response_code(201);
        echo json_encode(['ok' => true, 'project' => $newProj], JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($method === 'DELETE') {
        $id = $_GET['id'] ?? '';
        $items = readJsonArray($projectsFile);
        $filtered = array_filter($items, fn($item) => ($item['id'] ?? '') !== $id);
        writeJsonArray($projectsFile, $filtered);
        echo json_encode(['ok' => true]);
        exit;
    }
}

if ($route === 'leads') {
    if ($method === 'POST') {
        $body = readBody();
        $lead = [
            'id' => 'lead-' . round(microtime(true) * 1000),
            'type' => $body['type'] ?? 'quote',
            'service' => $body['service'] ?? 'Free Audit',
            'name' => $body['name'] ?? '',
            'email' => $body['email'] ?? '',
            'website' => $body['website'] ?? '',
            'contact_detail' => $body['contact_detail'] ?? '',
            'message' => $body['message'] ?? '',
            'created_at' => date('Y-m-d H:i')
        ];
        $leads = readJsonArray($leadsFile);
        array_unshift($leads, $lead);
        writeJsonArray($leadsFile, $leads);
        http_response_code(201);
        echo json_encode(['ok' => true, 'lead' => $lead]);
        exit;
    }

    if ($method === 'GET') {
        if (!isAuthorized($ADMIN_TOKEN)) {
            http_response_code(401);
            echo json_encode(['ok' => false, 'error' => 'Unauthorized']);
            exit;
        }
        echo json_encode(readJsonArray($leadsFile));
        exit;
    }
}

http_response_code(404);
echo json_encode(['ok' => false, 'error' => 'Not found']);
