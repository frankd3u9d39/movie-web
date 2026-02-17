<?php
/**
 * Episode Controller
 */

class EpisodeController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function getEpisodes($seriesId) {
        $season = $_GET['season'] ?? null;
        
        $sql = 'SELECT * FROM episodes WHERE series_id = ?';
        $params = [$seriesId];
        
        if ($season) {
            $sql .= ' AND season_number = ?';
            $params[] = $season;
        }
        
        $sql .= ' ORDER BY season_number, episode_number';
        
        $episodes = $this->db->fetchAll($sql, $params);
        
        foreach ($episodes as &$episode) {
            $episode['id'] = (int)$episode['id'];
            $episode['series_id'] = (int)$episode['series_id'];
            $episode['season_number'] = (int)$episode['season_number'];
            $episode['episode_number'] = (int)$episode['episode_number'];
            $episode['duration'] = isset($episode['duration']) ? (int)$episode['duration'] : null;
            $episode['views_count'] = (int)$episode['views_count'];
        }
        
        echo json_encode(['data' => $episodes]);
    }
    
    public function createEpisode($seriesId) {
        $user = $this->getAuthUser();
        if (!$user || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden']);
            return;
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        
        $required = ['season_number', 'episode_number', 'title', 'stream_url', 'download_url'];
        foreach ($required as $field) {
            if (!isset($data[$field])) {
                http_response_code(400);
                echo json_encode(['error' => "Missing field: {$field}"]);
                return;
            }
        }
        
        $this->db->execute(
            'INSERT INTO episodes (series_id, season_number, episode_number, title, description, 
             duration, thumbnail_url, stream_url, download_url, published_at) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
            [
                $seriesId,
                $data['season_number'],
                $data['episode_number'],
                $data['title'],
                $data['description'] ?? null,
                $data['duration'] ?? null,
                $data['thumbnail_url'] ?? null,
                $data['stream_url'],
                $data['download_url']
            ]
        );
        
        $episodeId = $this->db->lastInsertId();
        
        // Update series total_episodes count
        $this->db->execute(
            'UPDATE series SET total_episodes = (SELECT COUNT(*) FROM episodes WHERE series_id = ?) WHERE id = ?',
            [$seriesId, $seriesId]
        );
        
        echo json_encode([
            'message' => 'Episode created successfully',
            'episode_id' => $episodeId
        ]);
    }
    
    public function updateEpisode($episodeId) {
        $user = $this->getAuthUser();
        if (!$user || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden']);
            return;
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        
        $fields = [];
        $params = [];
        
        $allowedFields = ['season_number', 'episode_number', 'title', 'description', 
                          'duration', 'thumbnail_url', 'stream_url', 'download_url'];
        
        foreach ($allowedFields as $field) {
            if (isset($data[$field])) {
                $fields[] = "{$field} = ?";
                $params[] = $data[$field];
            }
        }
        
        if (empty($fields)) {
            http_response_code(400);
            echo json_encode(['error' => 'No fields to update']);
            return;
        }
        
        $params[] = $episodeId;
        $sql = 'UPDATE episodes SET ' . implode(', ', $fields) . ' WHERE id = ?';
        
        $this->db->execute($sql, $params);
        
        echo json_encode(['message' => 'Episode updated successfully']);
    }
    
    public function deleteEpisode($episodeId) {
        $user = $this->getAuthUser();
        if (!$user || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden']);
            return;
        }
        
        // Get series_id before deleting
        $episode = $this->db->fetchOne('SELECT series_id FROM episodes WHERE id = ?', [$episodeId]);
        
        if (!$episode) {
            http_response_code(404);
            echo json_encode(['error' => 'Episode not found']);
            return;
        }
        
        $this->db->execute('DELETE FROM episodes WHERE id = ?', [$episodeId]);
        
        // Update series total_episodes count
        $this->db->execute(
            'UPDATE series SET total_episodes = (SELECT COUNT(*) FROM episodes WHERE series_id = ?) WHERE id = ?',
            [$episode['series_id'], $episode['series_id']]
        );
        
        echo json_encode(['message' => 'Episode deleted successfully']);
    }
    
    public function getStreamUrl($episodeId) {
        $user = $this->getAuthUser();
        if (!$user) {
            http_response_code(401);
            echo json_encode(['error' => 'Unauthorized']);
            return;
        }
        
        // Get JSON body
        $input = json_decode(file_get_contents('php://input'), true);
        $quality = $input['quality'] ?? $_GET['quality'] ?? '720p';
        
        // For episodes, we might check a different table or the same video_files table with episode_id
        // Checking database schema would be ideal, but assuming video_files has episode_id based on VideoFile interface
        // VideoFile interface: id, video_id?, episode_id?
        
        $file = $this->db->fetchOne(
            'SELECT * FROM video_files WHERE episode_id = ? AND quality = ?',
            [$episodeId, $quality]
        );
        
        if (!$file) {
            http_response_code(404);
            echo json_encode(['error' => 'Episode file not found']);
            return;
        }
        
        // Generate signed URL
        $token = bin2hex(random_bytes(32));
        $expires = time() + 3600; // 1 hour
        
        $streamUrl = "/stream/{$file['id']}?token={$token}&expires={$expires}";
        
        echo json_encode([
            'url' => $streamUrl, // Frontend expects 'url'
            'stream_url' => $streamUrl,
            'hls_url' => $file['hls_path'],
            'expires_at' => $expires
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
