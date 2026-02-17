<?php
/**
 * API Entry Point
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Autoload classes
spl_autoload_register(function ($class) {
    $paths = [
        __DIR__ . '/core/' . $class . '.php',
        __DIR__ . '/controllers/' . $class . '.php',
    ];
    
    foreach ($paths as $path) {
        if (file_exists($path)) {
            require_once $path;
            return;
        }
    }
});

// Error handling
set_error_handler(function($errno, $errstr, $errfile, $errline) {
    throw new ErrorException($errstr, 0, $errno, $errfile, $errline);
});

set_exception_handler(function($e) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Internal server error',
        'message' => $e->getMessage()
    ]);
});

// Initialize router
$router = new Router();

// ============================================
// Authentication Routes
// ============================================
$router->post('/auth/register', function() {
    $controller = new AuthController();
    $controller->register();
});

$router->post('/auth/login', function() {
    $controller = new AuthController();
    $controller->login();
});

$router->get('/auth/me', function() {
    $controller = new AuthController();
    $controller->me();
});

$router->post('/auth/logout', function() {
    $controller = new AuthController();
    $controller->logout();
});

$router->put('/auth/profile', function() {
    $controller = new UserController();
    $controller->updateProfile();
});

// ============================================
// Video Routes
// ============================================
$router->get('/videos', function() {
    $controller = new VideoController();
    $controller->index();
});

$router->get('/videos/featured', function() {
    $controller = new VideoController();
    $controller->featured();
});

$router->get('/videos/trending', function() {
    $controller = new VideoController();
    $controller->trending();
});

$router->get('/videos/category/{slug}', function($slug) {
    $controller = new VideoController();
    $controller->byCategory($slug);
});

$router->get('/videos/search', function() {
    $controller = new VideoController();
    $controller->search();
});

$router->get('/videos/{id}', function($id) {
    $controller = new VideoController();
    $controller->show($id);
});

$router->post('/videos/{id}/stream', function($id) {
    $controller = new VideoController();
    $controller->getStreamUrl($id);
});

// ============================================
// Watchlist Routes
// ============================================
$router->get('/watchlist', function() {
    $controller = new WatchlistController();
    $controller->index();
});

$router->post('/watchlist', function() {
    $controller = new WatchlistController();
    $controller->add();
});

$router->delete('/watchlist/{videoId}', function($videoId) {
    $controller = new WatchlistController();
    $controller->remove($videoId);
});

// ============================================
// Download Routes
// ============================================
$router->post('/downloads/{videoId}', function($videoId) {
    $controller = new DownloadController();
    $controller->requestDownload($videoId);
});

$router->get('/downloads/file/{token}', function($token) {
    $controller = new DownloadController();
    $controller->downloadFile($token);
});

$router->get('/downloads', function() {
    $controller = new DownloadController();
    $controller->getUserDownloads();
});

// ============================================
// Admin Routes
// ============================================
$router->get('/admin/dashboard', function() {
    $controller = new AdminController();
    $controller->dashboard();
});

$router->get('/admin/videos', function() {
    $controller = new AdminController();
    $controller->getVideos();
});

$router->post('/admin/videos', function() {
    $controller = new AdminController();
    $controller->createVideo();
});

$router->put('/admin/videos/{id}', function($id) {
    $controller = new AdminController();
    $controller->updateVideo($id);
});

$router->delete('/admin/videos/{id}', function($id) {
    $controller = new AdminController();
    $controller->deleteVideo($id);
});

$router->get('/admin/users', function() {
    $controller = new AdminController();
    $controller->getUsers();
});

$router->get('/admin/downloads', function() {
    $controller = new AdminController();
    $controller->getDownloads();
});

$router->get('/admin/analytics', function() {
    $controller = new AdminController();
    $controller->getAnalytics();
});

$router->get('/admin/categories', function() {
    $controller = new AdminController();
    $controller->getCategories();
});

$router->post('/admin/categories', function() {
    $controller = new AdminController();
    $controller->createCategory();
});

$router->put('/admin/categories/{id}', function($id) {
    $controller = new AdminController();
    $controller->updateCategory($id);
});

$router->delete('/admin/categories/{id}', function($id) {
    $controller = new AdminController();
    $controller->deleteCategory($id);
});

// ============================================
// Category Routes
// ============================================
$router->get('/categories', function() {
    $db = Database::getInstance();
    $categories = $db->fetchAll('SELECT * FROM categories WHERE is_active = 1 ORDER BY name');
    echo json_encode(['data' => $categories]);
});

// ============================================
// Episode Routes
// ============================================
$router->get('/series/{seriesId}/episodes', function($seriesId) {
    $controller = new EpisodeController();
    $controller->getEpisodes($seriesId);
});

$router->post('/series/{seriesId}/episodes', function($seriesId) {
    $controller = new EpisodeController();
    $controller->createEpisode($seriesId);
});

$router->put('/episodes/{episodeId}', function($episodeId) {
    $controller = new EpisodeController();
    $controller->updateEpisode($episodeId);
});

$router->delete('/episodes/{episodeId}', function($episodeId) {
    $controller = new EpisodeController();
    $controller->deleteEpisode($episodeId);
});

$router->post('/episodes/{episodeId}/stream', function($episodeId) {
    $controller = new EpisodeController();
    $controller->getStreamUrl($episodeId);
});

$router->get('/admin/settings', function() {
    $controller = new SettingsController();
    $controller->getSettings();
});

$router->post('/admin/settings', function() {
    $controller = new SettingsController();
    $controller->updateSettings();
});

$router->get('/settings', function() {
    $controller = new SettingsController();
    $controller->getPublicSettings();
});

// Run router
$router->run();
