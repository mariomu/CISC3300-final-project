<?php
/**
 * Art Portfolio Application - Main Entry Point
 * 
 * This file serves as the main entry point for the art portfolio web application.
 * It handles environment configuration, routing, and application initialization.
 * 
 * Features:
 * - Environment variable loading from .env file
 * - Custom routing system for web pages and API endpoints
 * - Error handling and logging
 * - MVC architecture implementation
 *
 * @author Maia Munich
 * @version 1.0
 * @since 2025
 */

// Enable error reporting for development
error_reporting(E_ALL);
ini_set('display_errors', 1);

/**
 * Environment Configuration
 * Load environment variables from .env file for database and application settings
 */
$basePath = dirname(__DIR__);
$envFile = $basePath . '/.env';

// Log application startup for debugging
error_log("Starting application...");
error_log("Base path: " . $basePath);
error_log("Env file path: " . $envFile);

/**
 * Parse and load environment variables from .env file
 * This section reads the .env file and sets up environment variables
 * for database connection and other application settings
 */
if (file_exists($envFile)) {
    error_log(".env file found");
    $envContents = file_get_contents($envFile);
    error_log("Env file contents: " . $envContents);
    
    // Parse each line in the .env file
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        // Skip comments and empty lines, process key=value pairs
        if (strpos($line, '=') !== false && strpos($line, '#') !== 0) {
            list($key, $value) = explode('=', $line, 2);
            $key = trim($key);
            $value = trim($value);
            $_ENV[$key] = $value;
            putenv("$key=$value");
            error_log("Set environment variable: $key = $value");
        }
    }
    
    // Validate that all required database variables are set
    $required_vars = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASS', 'DB_SOCKET'];
    foreach ($required_vars as $var) {
        error_log("$var = " . (isset($_ENV[$var]) ? $_ENV[$var] : 'NOT SET'));
    }
} else {
    error_log("ERROR: .env file not found at: " . $envFile);
    die("Configuration Error: .env file not found. Please check the application configuration.");
}

/**
 * Request Processing and Routing
 * Parse the incoming request URI and set up routing variables
 */
// Extract the URI from the request, removing query parameters
$uri = $_SERVER["REQUEST_URI"] ?? '/';
$uri = strtok($uri, '?'); // Remove query string
$uriArray = explode("/", $uri);

// Set up application base path for file includes
$basePath = dirname(__DIR__);

/**
 * Application Bootstrap
 * Load all necessary classes and dependencies for the MVC architecture
 */
// Core framework classes
require_once $basePath . "/app/core/Controller.php";
require_once $basePath . "/app/models/Model.php";

// Model classes
require_once $basePath . "/app/models/Artwork.php";
require_once $basePath . "/app/models/Commission.php";

// View class
require_once $basePath . "/app/views/View.php";

// Controller classes
require_once $basePath . "/app/controllers/MainController.php";
require_once $basePath . "/app/controllers/ArtworkController.php";
require_once $basePath . "/app/controllers/ContactController.php";

// Import controller classes for use
use app\controllers\MainController;
use app\controllers\ArtworkController;
use app\controllers\ContactController;

/**
 * Routing System
 * Custom routing implementation that matches URLs to controller methods
 * Routes are processed in order of specificity (most specific first)
 */
$routeMatched = false;

/**
 * Homepage Route
 * Handles the main landing page of the art portfolio
 */
if ($uri === '/') {
    $controller = new MainController();
    $controller->homepage();
    $routeMatched = true;
    exit();
}

/**
 * Contact Page Route
 * Displays the contact form for commission requests
 */
if ($uri === '/contact') {
    $controller = new ContactController();
    $controller->index();
    $routeMatched = true;
    exit();
}

/**
 * API Routes
 * RESTful API endpoints for AJAX requests and data exchange
 */

// Commission submission API endpoint
if ($uri === '/api/commission' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $controller = new ContactController();
    $controller->submit();
    $routeMatched = true;
    exit();
}

// Get all artworks API endpoint
if ($uri === '/api/artworks' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $controller = new ArtworkController();
    $controller->getArtworksApi();
    $routeMatched = true;
    exit();
}

// Get single artwork by ID API endpoint
if (preg_match('/^\/api\/artworks\/(\d+)$/', $uri, $matches) && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $controller = new ArtworkController();
    $controller->getArtworkApi($matches[1]);
    $routeMatched = true;
    exit();
}

// Get artworks by class API endpoint (used by class.php)
if (preg_match('/^\/api\/artworks\/class\/([^\/]+)$/', $uri, $matches) && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $controller = new ArtworkController();
    $controller->getArtworksByClassApi(urldecode($matches[1])); // Pass decoded class name
    $routeMatched = true;
    exit();
}

/**
 * Artwork Display Routes
 * Routes for displaying artwork galleries and individual pieces
 */

// Main artwork gallery page
if ($uri === '/artworks') {
    $controller = new ArtworkController();
    $controller->index();
    $routeMatched = true;
    exit();
}

// Individual artwork detail page
if (preg_match('/^\/artworks\/(\d+)$/', $uri, $matches)) {
    $controller = new ArtworkController();
    $controller->show($matches[1]);
    $routeMatched = true;
    exit();
}

// Artworks filtered by year
if (preg_match('/^\/artworks\/year\/(\d+)$/', $uri, $matches)) {
    $controller = new ArtworkController();
    $controller->byYear($matches[1]);
    $routeMatched = true;
    exit();
}

// Artworks filtered by class/course
if (preg_match('/^\/artworks\/class\/([^\/]+)$/', $uri, $matches)) {
    $controller = new ArtworkController();
    $controller->byClass(urldecode($matches[1]));
    $routeMatched = true;
    exit();
}

/**
 * Error Handling
 * If no route matches the requested URI, display a 404 error page
 */
if (!$routeMatched) {
    http_response_code(404);
    include $basePath . '/app/views/404.html';
    exit();
} 