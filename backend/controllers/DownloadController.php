<?php
/**
 * Download Controller
 */

class DownloadController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function requestDownload($videoId) {
        $user = $this->getAuthUser();
        if (!$user) {
            http_response_code(401);
            echo json_encode(['error' => 'Unauthorized']);
            return;
        }
        
        // Check download limit
        if ($user['downloads_used'] >= $user['download_limit']) {
            http_response_code(403);
            echo json_encode(['error' => 'Download limit reached']);
            return;
        }
        
        $quality = $_GET['quality'] ?? '720p';
        
        $file = $this->db->fetchOne(
            'SELECT * FROM video_files WHERE video_id = ? AND quality = ? AND is_downloadable = 1',
            [$videoId, $quality]
        );
        
        if (!$file) {
            http_response_code(404);
            echo json_encode(['error' => 'Downloadable file not found']);
            return;
        }
        
        // Generate download token
        $token = bin2hex(random_bytes(32));
        $expires = time() + 900; // 15 minutes
        
        // Insert download record
        $this->db->execute(
            'INSERT INTO downloads (user_id, video_id, video_file_id, download_token, expires_at, ip_address, user_agent) 
             VALUES (?, ?, ?, ?, FROM_UNIXTIME(?), ?, ?)',
            [
                $user['id'],
                $videoId,
                $file['id'],
                $token,
                $expires,
                $_SERVER['REMOTE_ADDR'] ?? null,
                $_SERVER['HTTP_USER_AGENT'] ?? null
            ]
        );
        
        // Update user downloads count
        $this->db->execute(
            'UPDATE users SET downloads_used = downloads_used + 1 WHERE id = ?',
            [$user['id']]
        );
        
        $downloadUrl = "/api/downloads/file/{$token}";
        
        echo json_encode([
            'download_url' => $downloadUrl,
            'expires_at' => $expires,
            'file_size' => $file['file_size'],
            'quality' => $file['quality']
        ]);
    }
    
    public function downloadFile($token) {
        $download = $this->db->fetchOne(
            'SELECT d.*, vf.file_path, vf.file_size, v.title 
             FROM downloads d 
             JOIN video_files vf ON d.video_file_id = vf.id 
             JOIN videos v ON d.video_id = v.id 
             WHERE d.download_token = ? AND d.status = "pending"',
            [$token]
        );
        
        if (!$download) {
            http_response_code(404);
            echo json_encode(['error' => 'Download not found']);
            return;
        }
        
        // Check expiration
        if (strtotime($download['expires_at']) < time()) {
            $this->db->execute('UPDATE downloads SET status = "expired" WHERE id = ?', [$download['id']]);
            http_response_code(410);
            echo json_encode(['error' => 'Download link expired']);
            return;
        }
        
        // Update download status
        $this->db->execute(
            'UPDATE downloads SET status = "completed", downloaded_at = NOW() WHERE id = ?',
            [$download['id']]
        );
        
        // Update video downloads count
        $this->db->execute(
            'UPDATE videos SET downloads_count = downloads_count + 1 WHERE id = ?',
            [$download['video_id']]
        );
        
        // In production, serve file from S3 or CDN
        // For now, return download info
        echo json_encode([
            'message' => 'Download ready',
            'file_path' => $download['file_path'],
            'file_size' => $download['file_size'],
            'filename' => $download['title'] . '.mp4'
        ]);
    }
    
    public function getUserDownloads() {
        $user = $this->getAuthUser();
        if (!$user) {
            http_response_code(401);
            echo json_encode(['error' => 'Unauthorized']);
            return;
        }
        
        $downloads = $this->db->fetchAll(
            'SELECT d.*, v.title, v.poster_url, vf.quality 
             FROM downloads d 
             JOIN videos v ON d.video_id = v.id 
             JOIN video_files vf ON d.video_file_id = vf.id 
             WHERE d.user_id = ? 
             ORDER BY d.created_at DESC 
             LIMIT 50',
            [$user['id']]
        );
        
        echo json_encode([
            'downloads' => $downloads,
            'downloads_used' => $user['downloads_used'],
            'download_limit' => $user['download_limit']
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
