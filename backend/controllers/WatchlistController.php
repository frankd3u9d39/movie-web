<?php
/**
 * Watchlist Controller
 */

class WatchlistController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function index() {
        $user = $this->getAuthUser();
        if (!$user) {
            http_response_code(401);
            echo json_encode(['error' => 'Unauthorized']);
            return;
        }
        
        $results = $this->db->fetchAll(
            'SELECT w.id as w_id, w.user_id as w_user_id, w.created_at as w_created_at, v.* 
             FROM watchlist w 
             JOIN videos v ON w.video_id = v.id 
             WHERE w.user_id = ? 
             ORDER BY w.created_at DESC',
            [$user['id']]
        );
        
        $watchlist = [];
        foreach ($results as $row) {
            // Extract video fields
            $video = $row;
            // Remove watchlist specific fields from video object to be clean, 
            // though keeping them doesn't hurt much, it's better to clean up.
            unset($video['w_id']);
            unset($video['w_user_id']);
            unset($video['w_created_at']);
            
            $watchlist[] = [
                'id' => $row['w_id'],
                'user_id' => $row['w_user_id'],
                'video_id' => $row['id'], // Video ID from v.*
                'created_at' => $row['w_created_at'],
                'video' => $video
            ];
        }
        
        echo json_encode(['data' => $watchlist]);
    }
    
    public function add() {
        $user = $this->getAuthUser();
        if (!$user) {
            http_response_code(401);
            echo json_encode(['error' => 'Unauthorized']);
            return;
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        $videoId = $data['video_id'] ?? null;
        
        if (!$videoId) {
            http_response_code(400);
            echo json_encode(['error' => 'Video ID required']);
            return;
        }
        
        // Check if already in watchlist
        $existing = $this->db->fetchOne(
            'SELECT id FROM watchlist WHERE user_id = ? AND video_id = ?',
            [$user['id'], $videoId]
        );
        
        if ($existing) {
            echo json_encode(['message' => 'Already in watchlist']);
            return;
        }
        
        $this->db->execute(
            'INSERT INTO watchlist (user_id, video_id) VALUES (?, ?)',
            [$user['id'], $videoId]
        );
        
        echo json_encode(['message' => 'Added to watchlist']);
    }
    
    public function remove($videoId) {
        $user = $this->getAuthUser();
        if (!$user) {
            http_response_code(401);
            echo json_encode(['error' => 'Unauthorized']);
            return;
        }
        
        $this->db->execute(
            'DELETE FROM watchlist WHERE user_id = ? AND video_id = ?',
            [$user['id'], $videoId]
        );
        
        echo json_encode(['message' => 'Removed from watchlist']);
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
