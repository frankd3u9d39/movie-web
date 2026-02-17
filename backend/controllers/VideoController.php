<?php
/**
 * Video Controller
 */

class VideoController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function index() {
        $type = $_GET['type'] ?? null;
        $category = $_GET['category'] ?? null;
        $featured = $_GET['featured'] ?? null;
        $trending = $_GET['trending'] ?? null;
        $limit = $_GET['limit'] ?? 20;
        $offset = $_GET['offset'] ?? 0;
        
        $sql = 'SELECT v.*
                FROM videos v 
                WHERE v.status = "published"';
        
        $params = [];
        
        if ($type) {
            $sql .= ' AND v.type = ?';
            $params[] = $type;
        }
        
        if ($featured) {
            $sql .= ' AND v.is_featured = 1';
        }
        
        if ($trending) {
            $sql .= ' AND v.is_trending = 1';
        }
        
        if ($category) {
            $sql .= ' AND EXISTS (
                SELECT 1 FROM video_category vc 
                INNER JOIN categories c ON vc.category_id = c.id 
                WHERE vc.video_id = v.id AND c.slug = ?
            )';
            $params[] = $category;
        }
        
        $sql .= ' ORDER BY v.published_at DESC LIMIT ? OFFSET ?';
        $params[] = (int)$limit;
        $params[] = (int)$offset;
        
        $videos = $this->db->fetchAll($sql, $params);
        
        // Add categories for each video
        foreach ($videos as &$video) {
            $video = $this->formatVideo($video);
            $video['categories'] = $this->getVideoCategories($video['id']);
        }
        
        echo json_encode(['data' => $videos]);
    }
    
    public function featured() {
        $sql = 'SELECT v.*
                FROM videos v 
                WHERE v.status = "published" AND v.is_featured = 1
                ORDER BY v.published_at DESC 
                LIMIT 1';
        
        $videos = $this->db->fetchAll($sql);
        
        // Add categories for each video
        foreach ($videos as &$video) {
            $video = $this->formatVideo($video);
            $video['categories'] = $this->getVideoCategories($video['id']);
        }
        
        echo json_encode(['data' => $videos]);
    }
    
    public function trending() {
        $limit = $_GET['limit'] ?? 20;
        
        $sql = 'SELECT v.*
                FROM videos v 
                WHERE v.status = "published" AND v.is_trending = 1
                ORDER BY v.views_count DESC 
                LIMIT ?';
        
        $videos = $this->db->fetchAll($sql, [(int)$limit]);
        
        // Add categories for each video
        foreach ($videos as &$video) {
            $video = $this->formatVideo($video);
            $video['categories'] = $this->getVideoCategories($video['id']);
        }
        
        echo json_encode(['data' => $videos]);
    }
    
    public function byCategory($categorySlug) {
        $limit = $_GET['limit'] ?? 20;
        $page = $_GET['page'] ?? 1;
        $offset = ($page - 1) * $limit;
        
        $sql = 'SELECT DISTINCT v.*
                FROM videos v 
                INNER JOIN video_category vc ON v.id = vc.video_id 
                INNER JOIN categories c ON vc.category_id = c.id 
                WHERE v.status = "published" AND c.slug = ?
                ORDER BY v.published_at DESC 
                LIMIT ? OFFSET ?';
        
        $videos = $this->db->fetchAll($sql, [$categorySlug, (int)$limit, (int)$offset]);
        
        // Add categories for each video
        foreach ($videos as &$video) {
            $video = $this->formatVideo($video);
            $video['categories'] = $this->getVideoCategories($video['id']);
        }
        
        echo json_encode(['data' => $videos]);
    }
    
    public function show($id) {
        $sql = 'SELECT v.*
                FROM videos v 
                WHERE v.id = ? AND v.status = "published"';
        
        $video = $this->db->fetchOne($sql, [$id]);
        
        if (!$video) {
            http_response_code(404);
            echo json_encode(['error' => 'Video not found']);
            return;
        }
        
        // Format video
        $video = $this->formatVideo($video);
        
        // Get categories
        $video['categories'] = $this->getVideoCategories($video['id']);
        
        // Get video files
        $files = $this->db->fetchAll(
            'SELECT id, quality, file_size, bitrate, resolution, is_downloadable 
             FROM video_files WHERE video_id = ?',
            [$id]
        );
        
        $video['files'] = $files;
        
        // Increment views
        $this->db->execute('UPDATE videos SET views_count = views_count + 1 WHERE id = ?', [$id]);
        
        echo json_encode(['data' => $video]);
    }
    
    public function search() {
        $query = $_GET['q'] ?? '';
        $type = $_GET['type'] ?? null;
        $limit = $_GET['limit'] ?? 20;
        
        $sql = 'SELECT v.*
                FROM videos v 
                WHERE v.status = "published"';
        
        $params = [];
        
        if (!empty($query)) {
            $sql .= ' AND (v.title LIKE ? OR v.description LIKE ?)';
            $searchTerm = '%' . $query . '%';
            $params[] = $searchTerm;
            $params[] = $searchTerm;
        }
        
        if ($type) {
            $sql .= ' AND v.type = ?';
            $params[] = $type;
        }
        
        $sql .= ' ORDER BY v.views_count DESC LIMIT ?';
        $params[] = (int)$limit;
        
        $videos = $this->db->fetchAll($sql, $params);
        
        // Add categories for each video
        foreach ($videos as &$video) {
            $video = $this->formatVideo($video);
            $video['categories'] = $this->getVideoCategories($video['id']);
        }
        
        echo json_encode(['data' => $videos]);
    }
    
    private function getVideoCategories($videoId) {
        $categories = $this->db->fetchAll(
            'SELECT c.id, c.name, c.slug 
             FROM categories c
             INNER JOIN video_category vc ON c.id = vc.category_id
             WHERE vc.video_id = ?',
            [$videoId]
        );
        
        // Convert id to integer
        foreach ($categories as &$category) {
            $category['id'] = (int)$category['id'];
        }
        
        return $categories;
    }
    
    private function formatVideo($video) {
        // Convert numeric fields from strings to proper types
        $video['id'] = (int)$video['id'];
        $video['duration'] = isset($video['duration']) ? (int)$video['duration'] : null;
        $video['release_year'] = isset($video['release_year']) ? (int)$video['release_year'] : null;
        $video['rating'] = isset($video['rating']) ? (float)$video['rating'] : 0.0;
        $video['imdb_rating'] = isset($video['imdb_rating']) ? (float)$video['imdb_rating'] : null;
        $video['views_count'] = (int)$video['views_count'];
        $video['downloads_count'] = (int)$video['downloads_count'];
        $video['is_featured'] = (bool)$video['is_featured'];
        $video['is_trending'] = (bool)$video['is_trending'];
        
        return $video;
    }
    
    public function getStreamUrl($id) {
        $user = $this->getAuthUser();
        if (!$user) {
            http_response_code(401);
            echo json_encode(['error' => 'Unauthorized']);
            return;
        }
        
        // Get JSON body
        $input = json_decode(file_get_contents('php://input'), true);
        $quality = $input['quality'] ?? $_GET['quality'] ?? '720p';
        
        $file = $this->db->fetchOne(
            'SELECT * FROM video_files WHERE video_id = ? AND quality = ?',
            [$id, $quality]
        );
        
        if (!$file) {
            http_response_code(404);
            echo json_encode(['error' => 'Video file not found']);
            return;
        }
        
        // Generate signed URL (simplified - in production use proper signing)
        $token = bin2hex(random_bytes(32));
        $expires = time() + 3600; // 1 hour
        
        $streamUrl = "/stream/{$file['id']}?token={$token}&expires={$expires}";
        
        echo json_encode([
            'url' => $streamUrl,
            'stream_url' => $streamUrl, // Keep for backward compat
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
