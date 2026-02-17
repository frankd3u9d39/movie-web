<?php

class SettingsController {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    public function getSettings() {
        $user = $this->getAuthUser();
        if (!$user) {
            $headers = function_exists('getallheaders') ? getallheaders() : [];
            $k = isset($headers['Authorization']) ? 'Authorization' : (isset($headers['authorization']) ? 'authorization' : null);
            $hByFunc = $k ? $headers[$k] : null;
            $hByServer = $_SERVER['HTTP_AUTHORIZATION'] ?? null;
            
            http_response_code(403);
            echo json_encode([
                'error' => 'Forbidden: Auth Failed. Token: ' . ($hByFunc ? 'H-Func' : ($hByServer ? 'H-Serv' : 'None')),
                'debug_role' => 'No User'
            ]);
            return;
        }
        if ($user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden: Role Mismatch. Found: ' . $user['role']]);
            return;
        }

        $settings = $this->db->fetchAll('SELECT * FROM settings');
        $formattedSettings = [];
        foreach ($settings as $setting) {
            $formattedSettings[$setting['key']] = $setting['value'];
        }

        echo json_encode([
            'success' => true,
            'data' => [
                'settings' => $formattedSettings
            ]
        ]);
    }

    public function getPublicSettings() {
        $allowedKeys = [
            'site_name', 
            'site_description', 
            'primary_color', 
            'maintenance_mode', 
            'registration_enabled',
            'dark_mode'
        ];
        
        // Construct placeholders for IN clause
        $placeholders = implode(',', array_fill(0, count($allowedKeys), '?'));
        
        $settings = $this->db->fetchAll(
            "SELECT * FROM settings WHERE `key` IN ($placeholders)", 
            $allowedKeys
        );
        
        $formattedSettings = [];
        foreach ($settings as $setting) {
            $formattedSettings[$setting['key']] = $setting['value'];
        }

        echo json_encode([
            'success' => true,
            'data' => [
                'settings' => $formattedSettings
            ]
        ]);
    }

    public function updateSettings() {
        $user = $this->getAuthUser();
        if (!$user) {
            $headers = function_exists('getallheaders') ? getallheaders() : [];
            $k = isset($headers['Authorization']) ? 'Authorization' : (isset($headers['authorization']) ? 'authorization' : null);
            $hByFunc = $k ? $headers[$k] : null;
            $hByServer = $_SERVER['HTTP_AUTHORIZATION'] ?? null;
            
            http_response_code(403);
            echo json_encode([
                'error' => 'Forbidden: Auth Failed. Token: ' . ($hByFunc ? 'H-Func' : ($hByServer ? 'H-Serv' : 'None')),
                'debug_role' => 'No User'
            ]);
            return;
        }
        if ($user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden: Role Mismatch. Found: ' . $user['role']]);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid input']);
            return;
        }

        foreach ($input as $key => $value) {
            // Check if setting exists
            $existing = $this->db->fetchOne('SELECT id FROM settings WHERE `key` = ?', [$key]);
            
            // Cast booleans to strings explicitly
            if (is_bool($value)) {
                $value = $value ? 'true' : 'false';
            }

            if ($existing) {
                $this->db->query('UPDATE settings SET `value` = ? WHERE `key` = ?', [$value, $key]);
            } else {
                $this->db->query('INSERT INTO settings (`key`, `value`) VALUES (?, ?)', [$key, $value]);
            }
        }

        echo json_encode(['message' => 'Settings updated successfully']);
    }

    private function getAuthUser() {
        if (function_exists('getallheaders')) {
            $headers = getallheaders();
            $authHeader = isset($headers['Authorization']) ? $headers['Authorization'] : (isset($headers['authorization']) ? $headers['authorization'] : null);
        } else {
            $authHeader = isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : null;
        }

        $token = $authHeader ? trim(preg_replace('/^Bearer\s+/i', '', $authHeader)) : null;
        
        if (!$token) {
            return null;
        }
        
        $payload = JWT::decode($token);
        if (!$payload) {
            return null;
        }
        
        return $this->db->fetchOne('SELECT * FROM users WHERE id = ?', [$payload['user_id']]);
    }
}
