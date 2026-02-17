<?php
/**
 * Admin Controller
 */

class AdminController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function dashboard() {
        $user = $this->getAuthUser();
        if (!$user || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden']);
            return;
        }
        
        $stats = [
            'total_users' => $this->db->fetchOne('SELECT COUNT(*) as count FROM users')['count'],
            'total_videos' => $this->db->fetchOne('SELECT COUNT(*) as count FROM videos')['count'],
            'total_views' => $this->db->fetchOne('SELECT SUM(views_count) as total FROM videos')['total'] ?? 0,
            'total_downloads' => $this->db->fetchOne('SELECT COUNT(*) as count FROM downloads WHERE status = "completed"')['count'],
            'active_subscriptions' => $this->db->fetchOne('SELECT COUNT(*) as count FROM users WHERE subscription_status != "free"')['count']
        ];
        
        $recentVideos = $this->db->fetchAll(
            'SELECT id, title, views_count, downloads_count, created_at FROM videos ORDER BY created_at DESC LIMIT 10'
        );
        
        $topVideos = $this->db->fetchAll(
            'SELECT id, title, views_count, downloads_count FROM videos ORDER BY views_count DESC LIMIT 10'
        );
        
        $recentUsers = $this->db->fetchAll(
            'SELECT id, name, email, subscription_status, created_at FROM users ORDER BY created_at DESC LIMIT 5'
        );
        
        echo json_encode([
            'stats' => $stats,
            'recent_videos' => $recentVideos,
            'top_videos' => $topVideos,
            'recent_users' => $recentUsers
        ]);
    }
    
    public function createVideo() {
        $user = $this->getAuthUser();
        if (!$user || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden']);
            return;
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        
        // Log received data for debugging
        error_log('Received video data: ' . print_r($data, true));
        
        $required = ['title', 'description', 'type'];
        foreach ($required as $field) {
            if (!isset($data[$field])) {
                http_response_code(400);
                echo json_encode(['error' => "Missing field: {$field}"]);
                return;
            }
        }
        
        // Validate movie-specific fields
        if ($data['type'] === 'movie') {
            if (empty($data['stream_url']) || empty($data['download_url'])) {
                http_response_code(400);
                echo json_encode(['error' => 'Movies require stream_url and download_url']);
                return;
            }
        }
        
        $slug = $this->generateSlug($data['title']);
        
        $this->db->execute(
            'INSERT INTO videos (title, slug, description, type, poster_url, backdrop_url, trailer_url, 
             stream_url, download_url, duration, release_year, rating, age_rating, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $data['title'],
                $slug,
                $data['description'],
                $data['type'],
                $data['poster_url'] ?? null,
                $data['backdrop_url'] ?? null,
                $data['trailer_url'] ?? null,
                $data['stream_url'] ?? null,
                $data['download_url'] ?? null,
                $data['duration'] ?? null,
                $data['release_year'] ?? null,
                $data['rating'] ?? 0,
                $data['age_rating'] ?? null,
                $data['status'] ?? 'draft'
            ]
        );
        
        $videoId = $this->db->lastInsertId();
        
        // Add categories
        if (isset($data['categories']) && is_array($data['categories'])) {
            foreach ($data['categories'] as $categoryId) {
                $this->db->execute(
                    'INSERT INTO video_category (video_id, category_id) VALUES (?, ?)',
                    [$videoId, $categoryId]
                );
            }
        }
        
        // If it's a series, create series record and episodes
        if ($data['type'] === 'series') {
            $this->db->execute(
                'INSERT INTO series (video_id, total_seasons, total_episodes, status) VALUES (?, ?, ?, ?)',
                [$videoId, 1, 0, 'ongoing']
            );
            
            $seriesId = $this->db->lastInsertId();
            
            // Add episodes if provided
            if (isset($data['episodes']) && is_array($data['episodes'])) {
                foreach ($data['episodes'] as $episode) {
                    $this->db->execute(
                        'INSERT INTO episodes (series_id, season_number, episode_number, title, description, 
                         duration, thumbnail_url, stream_url, download_url, published_at) 
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
                        [
                            $seriesId,
                            $episode['season_number'],
                            $episode['episode_number'],
                            $episode['title'],
                            $episode['description'] ?? null,
                            $episode['duration'] ?? null,
                            $episode['thumbnail_url'] ?? null,
                            $episode['stream_url'],
                            $episode['download_url']
                        ]
                    );
                }
                
                // Update total episodes count
                $episodeCount = count($data['episodes']);
                $this->db->execute(
                    'UPDATE series SET total_episodes = ? WHERE id = ?',
                    [$episodeCount, $seriesId]
                );
            }
        }
        
        echo json_encode([
            'success' => true,
            'message' => 'Video created successfully',
            'video_id' => $videoId
        ]);
    }
    
    public function updateVideo($id) {
        $user = $this->getAuthUser();
        if (!$user || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden']);
            return;
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        
        $fields = [];
        $params = [];
        
        $allowedFields = ['title', 'description', 'poster_url', 'backdrop_url', 'trailer_url', 
                          'stream_url', 'download_url', 'duration', 'release_year', 'rating', 
                          'age_rating', 'status', 'is_featured', 'is_trending'];
        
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
        
        $params[] = $id;
        $sql = 'UPDATE videos SET ' . implode(', ', $fields) . ' WHERE id = ?';
        
        $this->db->execute($sql, $params);
        
        echo json_encode(['message' => 'Video updated successfully']);
    }
    
    public function deleteVideo($id) {
        $user = $this->getAuthUser();
        if (!$user || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden']);
            return;
        }
        
        $this->db->execute('DELETE FROM videos WHERE id = ?', [$id]);
        
        echo json_encode(['message' => 'Video deleted successfully']);
    }
    
    public function getVideos() {
        $user = $this->getAuthUser();
        if (!$user || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden']);
            return;
        }
        
        $videos = $this->db->fetchAll(
            'SELECT v.*, 
            (SELECT COUNT(*) FROM episodes e WHERE e.series_id = s.id) as episode_count
            FROM videos v 
            LEFT JOIN series s ON v.id = s.video_id
            ORDER BY v.created_at DESC'
        );
        
        // Format numbers
        foreach ($videos as &$video) {
             $video['id'] = (int)$video['id'];
             $video['views_count'] = (int)$video['views_count'];
             $video['rating'] = (float)$video['rating'];
             // Ensure episode_count is set correctly if not series
             $video['episode_count'] = $video['episode_count'] ? (int)$video['episode_count'] : 0;
        }
        
        
        echo json_encode(['videos' => $videos]);
    }
    
    public function getDownloads() {
        $user = $this->getAuthUser();
        if (!$user || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden']);
            return;
        }

        $downloads = $this->db->fetchAll(
            'SELECT d.*, u.name as user_name, u.email as user_email, v.title as video_title, e.title as episode_title
            FROM downloads d
            JOIN users u ON d.user_id = u.id
            LEFT JOIN videos v ON d.video_id = v.id
            LEFT JOIN episodes e ON d.episode_id = e.id
            ORDER BY d.created_at DESC'
        );

        echo json_encode(['downloads' => $downloads]);
    }

    public function getAnalytics() {
        $user = $this->getAuthUser();
        if (!$user || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden']);
            return;
        }

        // Basic Analytics
        $today = date('Y-m-d 00:00:00');
        $monthStart = date('Y-m-01 00:00:00');

        $dailyActiveUsers = $this->db->fetchOne(
            "SELECT COUNT(DISTINCT user_id) as count FROM watch_history WHERE last_watched_at >= ?", 
            [$today]
        )['count'] ?? 0;

        $newVideosMonth = $this->db->fetchOne(
            "SELECT COUNT(*) as count FROM videos WHERE created_at >= ?", 
            [$monthStart]
        )['count'] ?? 0;

        $viewsToday = $this->db->fetchOne(
            "SELECT COUNT(*) as count FROM watch_history WHERE last_watched_at >= ?", 
            [$today]
        )['count'] ?? 0;
        
        $downloadsToday = $this->db->fetchOne(
            "SELECT COUNT(*) as count FROM downloads WHERE created_at >= ?", 
            [$today]
        )['count'] ?? 0;

        // Top Videos (Week) - Approximation
        $weekStart = date('Y-m-d 00:00:00', strtotime('-7 days'));
        $topVideos = $this->db->fetchAll(
            "SELECT v.title, COUNT(wh.id) as views 
            FROM videos v 
            JOIN watch_history wh ON v.id = wh.video_id 
            WHERE wh.last_watched_at >= ?
            GROUP BY v.id 
            ORDER BY views DESC LIMIT 5",
            [$weekStart]
        );

        echo json_encode([
            'stats' => [
                'daily_active_users' => $dailyActiveUsers,
                'new_videos_month' => $newVideosMonth,
                'views_today' => $viewsToday,
                'downloads_today' => $downloadsToday
            ],
            'top_videos' => $topVideos
        ]);
    }

    // Category Management
    public function getCategories() {
        // Admin sees all, even inactive
        $categories = $this->db->fetchAll('SELECT * FROM categories ORDER BY name');
        echo json_encode(['categories' => $categories]);
    }

    public function createCategory() {
        $user = $this->getAuthUser();
        if (!$user || $user['role'] !== 'admin') {
             http_response_code(403);
             echo json_encode(['error' => 'Forbidden']);
             return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        if (!isset($input['name']) || !isset($input['slug'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Name and slug are required']);
            return;
        }

        $this->db->query(
            'INSERT INTO categories (name, slug, description, is_active) VALUES (?, ?, ?, ?)',
            [$input['name'], $input['slug'], $input['description'] ?? '', $input['is_active'] ?? 1]
        );

        echo json_encode(['message' => 'Category created', 'id' => $this->db->lastInsertId()]);
    }

    public function updateCategory($id) {
         $user = $this->getAuthUser();
         if (!$user || $user['role'] !== 'admin') {
             http_response_code(403);
             echo json_encode(['error' => 'Forbidden']);
             return;
         }

         $input = json_decode(file_get_contents('php://input'), true);
         $fields = [];
         $params = [];

         if (isset($input['name'])) { $fields[] = 'name = ?'; $params[] = $input['name']; }
         if (isset($input['slug'])) { $fields[] = 'slug = ?'; $params[] = $input['slug']; }
         if (isset($input['description'])) { $fields[] = 'description = ?'; $params[] = $input['description']; }
         if (isset($input['is_active'])) { $fields[] = 'is_active = ?'; $params[] = $input['is_active']; }

         if (empty($fields)) {
             http_response_code(400);
             echo json_encode(['error' => 'No fields to update']);
             return;
         }

         $params[] = $id;
         $this->db->query(
             "UPDATE categories SET " . implode(', ', $fields) . " WHERE id = ?",
             $params
         );

         echo json_encode(['message' => 'Category updated']);
    }

    public function deleteCategory($id) {
        $user = $this->getAuthUser();
        if (!$user || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden']);
            return;
        }

        $this->db->query('DELETE FROM categories WHERE id = ?', [$id]);
        echo json_encode(['message' => 'Category deleted']);
    }

    public function getUsers() {
        $user = $this->getAuthUser();
        if (!$user || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden']);
            return;
        }
        
        $users = $this->db->fetchAll(
            'SELECT id, name, email, role, subscription_status, downloads_used, download_limit, 
             is_active, created_at FROM users ORDER BY created_at DESC'
        );
        
        echo json_encode(['users' => $users]);
    }
    
    private function generateSlug($title) {
        $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $title)));
        return $slug;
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
