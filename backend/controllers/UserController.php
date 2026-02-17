<?php

class UserController {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    public function updateProfile() {
        $user = $this->getAuthUser();
        if (!$user) {
            http_response_code(401);
            echo json_encode(['error' => 'Unauthorized']);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input) {
             http_response_code(400);
             echo json_encode(['error' => 'Invalid input']);
             return;
        }

        $fields = [];
        $params = [];

        if (isset($input['name'])) { $fields[] = 'name = ?'; $params[] = $input['name']; }
        if (isset($input['email'])) { 
            // Check if email is taken by another user
            $existing = $this->db->fetchOne('SELECT id FROM users WHERE email = ? AND id != ?', [$input['email'], $user['id']]);
            if ($existing) {
                http_response_code(400);
                echo json_encode(['error' => 'Email already in use']);
                return;
            }
            $fields[] = 'email = ?'; 
            $params[] = $input['email']; 
        }
        
        if (isset($input['password'])) {
             $fields[] = 'password = ?';
             $params[] = password_hash($input['password'], PASSWORD_DEFAULT);
        }

        if (empty($fields)) {
             http_response_code(400);
             echo json_encode(['error' => 'No fields to update']);
             return;
        }

        $params[] = $user['id'];
        $this->db->execute( // Changed to execute as query() might be a wrapper or direct PDO
            "UPDATE users SET " . implode(', ', $fields) . " WHERE id = ?",
            $params
        );

        echo json_encode(['message' => 'Profile updated successfully']);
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
