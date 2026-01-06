<?php
/**
 * ACS-AM Seviços Admin API
 * 
 * Endpoints:
 * - POST with action=login              - Admin login
 * - POST with action=change_password    - Change admin password
 * - POST with action=change_credentials - Change username & password
 */

ini_set('display_errors', 0);
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-API-Key');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// ========================================
// paths
// ========================================
define('ADMIN_JSON_PATH', __DIR__ . '/../data/admin.json');

// ========================================
// FUNÇÕES AUXILIARES
// ========================================

function jsonResponse($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data);
    exit;
}

function getAdminData() {
    if (!file_exists(ADMIN_JSON_PATH)) {
        // Create default admin file
        $default = ['admin' => ['username' => 'admin', 'password' => 'Mundial.012']];
        file_put_contents(ADMIN_JSON_PATH, json_encode($default, JSON_PRETTY_PRINT));
        chmod(ADMIN_JSON_PATH, 0600);
        return $default;
    }
    
    $content = file_get_contents(ADMIN_JSON_PATH);
    return json_decode($content, true) ?: ['admin' => ['username' => 'admin', 'password' => 'Mundial.012']];
}

function saveAdminData($data) {
    $result = file_put_contents(ADMIN_JSON_PATH, json_encode($data, JSON_PRETTY_PRINT));
    if ($result !== false) {
        chmod(ADMIN_JSON_PATH, 0600);
    }
    return $result !== false;
}

// ========================================
// MANIPULADOR PRINCIPAL
// ========================================

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true) ?: [];

// GET - Verifique se a API está disponível
if ($method === 'GET') {
    jsonResponse(['success' => true, 'message' => 'A API de administração está em execução']);
}

// POST - Lidar com acões
if ($method === 'POST') {
    $action = $input['action'] ?? '';
    
    // ---- LOGIN ----
    if ($action === 'login') {
        $username = $input['username'] ?? '';
        $password = $input['password'] ?? '';
        
        if (empty($username) || empty($password)) {
            jsonResponse(['success' => false, 'message' => 'É necessário utilizar uma senha'], 400);
        }
        
        $adminData = getAdminData();
        $admin = $adminData['admin'] ?? null;
        
        if ($admin && $admin['username'] === $username && $admin['password'] === $password) {
            jsonResponse(['success' => true, 'message' => 'Login com sucesso']);
        } else {
            jsonResponse(['success' => false, 'message' => 'Credenciais inválidas'], 401);
        }
    }
    
    // ---- ALTERAR SENHA ----
    if ($action === 'change_password') {
        $currentPassword = $input['current_password'] ?? '';
        $newPassword = $input['new_password'] ?? '';
        
        if (empty($currentPassword) || empty($newPassword)) {
            jsonResponse(['success' => false, 'message' => 'Senha atual e nova necessária'], 400);
        }
        
        $adminData = getAdminData();
        $admin = $adminData['admin'] ?? null;
        
        if (!$admin || $admin['password'] !== $currentPassword) {
            jsonResponse(['success' => false, 'message' => 'Senha atual está incorreta'], 401);
        }
        
        // Update password
        $adminData['admin']['password'] = $newPassword;
        
        if (saveAdminData($adminData)) {
            jsonResponse(['success' => true, 'message' => 'Senha atualizada com sucesso']);
        } else {
            jsonResponse(['success' => false, 'message' => 'Falha ao salvar a nova Senha'], 500);
        }
    }
    
    // ---- ALTERAR CREDENCIAIS (nome de utilizador + palavra-passe) ----
    if ($action === 'change_credentials') {
        $currentPassword = $input['current_password'] ?? '';
        $newUsername = $input['new_username'] ?? '';
        $newPassword = $input['new_password'] ?? '';
        
        if (empty($currentPassword) || empty($newUsername) || empty($newPassword)) {
            jsonResponse(['success' => false, 'message' => 'Todos os campos são obrigatórios.'], 400);
        }
        
        $adminData = getAdminData();
        $admin = $adminData['admin'] ?? null;
        
        if (!$admin || $admin['password'] !== $currentPassword) {
            jsonResponse(['success' => false, 'message' => 'Senha atual está incorreta'], 401);
        }
        
        // Update credentials
        $adminData['admin']['username'] = $newUsername;
        $adminData['admin']['password'] = $newPassword;
        
        if (saveAdminData($adminData)) {
            jsonResponse(['success' => true, 'message' => 'Credenciais atualizadas com sucesso']);
        } else {
            jsonResponse(['success' => false, 'message' => 'Falha ao salvar as credenciais'], 500);
        }
    }

    jsonResponse(['success' => false, 'message' => 'Ação desconhecida'], 400);
}

jsonResponse(['success' => false, 'message' => 'Método não permitido'], 405);
