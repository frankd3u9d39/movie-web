<?php
/**
 * Authentication Controller
 */

class AuthController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function register() {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($data['name']) || !isset($data['email']) || !isset($data['password'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Missing required fields']);
            return;
        }
        
        // Check if email exists
        $existing = $this->db->fetchOne('SELECT id FROM users WHERE email = ?', [$data['email']]);
        if ($existing) {
            http_response_code(409);
            echo json_encode(['error' => 'Email already exists']);
            return;
        }
        
        // Hash password
        $hashedPassword = password_hash($data['password'], PASSWORD_BCRYPT);
        
        // Insert user
        $this->db->execute(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [$data['name'], $data['email'], $hashedPassword]
        );
        
        $userId = $this->db->lastInsertId();
        
        // Generate token
        $token = JWT::encode(['user_id' => $userId, 'role' => 'user']);
        
        echo json_encode([
            'success' => true,
            'data' => [
                'user' => [
                    'id' => $userId,
                    'name' => $data['name'],
                    'email' => $data['email'],
                    'role' => 'user',
                    'subscription_status' => 'free',
                    'download_limit' => 5,
                    'downloads_used' => 0,
                    'is_active' => true,
                    'created_at' => date('Y-m-d H:i:s')
                ],
                'access_token' => $token,
                'token_type' => 'Bearer',
                'expires_in' => 3600
            ]
        ]);
    }
    
    public function login() {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($data['email']) || !isset($data['password'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Missing email or password']);
            return;
        }
        
        // Find user
        $user = $this->db->fetchOne('SELECT * FROM users WHERE email = ?', [$data['email']]);
        
        if (!$user || !password_verify($data['password'], $user['password'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Invalid credentials']);
            return;
        }
        
        if (!$user['is_active']) {
            http_response_code(403);
            echo json_encode(['error' => 'Account is inactive']);
            return;
        }
        
        // Generate token
        $token = JWT::encode(['user_id' => $user['id'], 'role' => $user['role']]);
        
        echo json_encode([
            'success' => true,
            'data' => [
                'user' => [
                    'id' => $user['id'],
                    'name' => $user['name'],
                    'email' => $user['email'],
                    'role' => $user['role'],
                    'avatar' => $user['avatar'],
                    'subscription_status' => $user['subscription_status'],
                    'subscription_expires_at' => $user['subscription_expires_at'],
                    'download_limit' => $user['download_limit'],
                    'downloads_used' => $user['downloads_used'],
                    'is_active' => $user['is_active'],
                    'created_at' => $user['created_at']
                ],
                'access_token' => $token,
                'token_type' => 'Bearer',
                'expires_in' => 3600
            ]
        ]);
    }
    
    public function me() {
        $user = $this->getAuthUser();
        
        if (!$user) {
            http_response_code(401);
            echo json_encode(['error' => 'Unauthorized']);
            return;
        }
        
        unset($user['password']);
        echo json_encode(['user' => $user]);
    }
    
    public function logout() {
        // Since we're using JWT tokens, logout is handled client-side
        // by removing the token. This endpoint just confirms the action.
        echo json_encode([
            'success' => true,
            'message' => 'Logged out successfully'
        ]);
    }
    
    private function getAuthUser() {
        if (function_exists('getallheaders')) {
            $headers = getallheaders();
            $authHeader = isset($headers['Authorization']) ? $headers['Authorization'] : (isset($headers['authorization']) ? $headers['authorization'] : null);
        } else {
            $authHeader = isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : null;
        }

        $token = $authHeader ? str_replace('Bearer ', '', $authHeader) : null;
        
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
