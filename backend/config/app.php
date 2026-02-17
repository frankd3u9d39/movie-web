<?php
/**
 * Application Configuration
 */

return [
    'name' => 'VODFLIX API',
    'env' => getenv('APP_ENV') ?: 'production',
    'debug' => getenv('APP_DEBUG') === 'true',
    'url' => getenv('APP_URL') ?: 'http://localhost:8000',
    'timezone' => 'UTC',
    
    // JWT Configuration
    'jwt_secret' => getenv('JWT_SECRET') ?: 'your-secret-key-change-this',
    'jwt_ttl' => 3600, // 1 hour
    'jwt_refresh_ttl' => 1209600, // 2 weeks
    
    // AWS S3 Configuration
    'aws' => [
        'key' => getenv('AWS_ACCESS_KEY_ID'),
        'secret' => getenv('AWS_SECRET_ACCESS_KEY'),
        'region' => getenv('AWS_DEFAULT_REGION') ?: 'us-east-1',
        'bucket' => getenv('AWS_BUCKET'),
        'url' => getenv('AWS_URL'),
    ],
    
    // CDN Configuration
    'cdn_url' => getenv('CDN_URL') ?: '',
    
    // Streaming Configuration
    'streaming_url_ttl' => 3600, // 1 hour
    'download_url_ttl' => 900, // 15 minutes
    
    // CORS Configuration
    'cors' => [
        'allowed_origins' => explode(',', getenv('CORS_ALLOWED_ORIGINS') ?: 'http://localhost:3000'),
        'allowed_methods' => ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        'allowed_headers' => ['Content-Type', 'Authorization', 'X-Requested-With'],
        'exposed_headers' => [],
        'max_age' => 3600,
        'supports_credentials' => true,
    ],
];
