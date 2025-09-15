<?php
/**
 * Router Class
 * 
 * This class handles URL routing for the MVC application. It parses incoming
 * requests and routes them to appropriate controller methods based on the URL
 * pattern and HTTP method.
 * 
 * Features:
 * - URL parsing and route matching
 * - RESTful API routing
 * - Controller instantiation and method calling
 * - 404 error handling
 * - Support for both web pages and API endpoints
 * 
 * @author Maia Munich
 * @version 1.0
 * @since 2025
 *

namespace app\core;

use app\controllers\MainController;
use app\controllers\UserController;
use app\controllers\ContactController;
use app\controllers\ArtworkController;

class Router {
    /**
     * Array containing the parsed URI segments
     * @var array
     */
    public $uriArray;

    /**
     * Router constructor
     * 
     * Initializes the router by parsing the current request URI
     * and handling the appropriate route.
     */
    function __construct() {
        $this->uriArray = $this->routeSplit();
        $this->handleRoutes();
    }

    /**
     * Parse the request URI into segments
     * 
     * Splits the request URI into an array of segments, removing
     * query parameters for clean routing.
     * 
     * @return array Array of URI segments
     */
    protected function routeSplit() {
        // Remove query parameters from the URI
        $removeQueryParams = strtok($_SERVER["REQUEST_URI"], '?');
        // Split the URI into segments
        return explode("/", $removeQueryParams);
    }

    /**
     * Main route handling method
     * 
     * Analyzes the request and routes it to the appropriate controller
     * and method based on the URL pattern and HTTP method.
     */
    protected function handleRoutes() {
        // Extract request information
        $method = $_SERVER['REQUEST_METHOD'];
        $path = $this->uriArray[1] ?? '';
        $id = $this->uriArray[2] ?? null;
        $api = $path === 'api';
        $apiPath = $this->uriArray[2] ?? '';
        $apiId = $this->uriArray[3] ?? null;

        // Handle API routes separately from web routes
        if ($api) {
            $this->handleApiRoutes($apiPath, $apiId, $method);
            return;
        }

        // Handle main application routes
        if ($path === '' && $method === 'GET') {
            $mainController = new MainController();
            $mainController->homepage();
            return;
        }

        // Handle artwork-related routes
        if ($path === 'artworks') {
            $artworkController = new ArtworkController();
            
            if ($id === null) {
                // GET /artworks - List all artworks
                if ($method === 'GET') {
                    $artworkController->gallery();
                }
                // POST /artworks - Create new artwork
                else if ($method === 'POST') {
                    $artworkController->create();
                }
            } else {
                // GET /artworks/{id} - Show single artwork
                if ($method === 'GET') {
                    $artworkController->show($id);
                }
                // PUT /artworks/{id} - Update artwork
                else if ($method === 'PUT') {
                    $artworkController->update($id);
                }
                // DELETE /artworks/{id} - Delete artwork
                else if ($method === 'DELETE') {
                    $artworkController->delete($id);
                }
            }
            return;
        }

        // Handle user management routes
        if ($path === 'users' && $method === 'GET') {
            $userController = new UserController();
            $userController->usersView();
            return;
        }

        // Handle contact form routes
        if ($path === 'contact') {
            $contactController = new ContactController();
            if ($method === 'GET') {
                $contactController->contactView();
            }
            return;
        }

        // Handle 404 for unknown routes
        http_response_code(404);
        $view = new View();
        $view->render('errors/404');
    }

    /**
     * Handle API routes
     * 
     * Processes API requests and routes them to appropriate controller methods.
     * API routes follow RESTful conventions and return JSON responses.
     * 
     * @param string $path The API endpoint path
     * @param string|null $id Optional ID parameter
     * @param string $method HTTP method (GET, POST, PUT, DELETE)
     */
    protected function handleApiRoutes($path, $id, $method) {
        switch ($path) {
            case 'artworks':
                $artworkController = new ArtworkController();
                if ($id === null) {
                    // GET /api/artworks - Get all artworks
                    if ($method === 'GET') {
                        $artworkController->getArtworksApi();
                    }
                } else {
                    // GET /api/artworks/{id} - Get single artwork
                    if ($method === 'GET') {
                        $artworkController->getArtworkApi($id);
                    }
                }
                break;

            case 'users':
                $userController = new UserController();
                if ($method === 'GET') {
                    $userController->getUsers();
                }
                break;

            case 'commission':
                $contactController = new ContactController();
                if ($method === 'POST') {
                    $contactController->handleCommission();
                }
                break;

            default:
                // Return 404 for unknown API endpoints
                http_response_code(404);
                echo json_encode(['error' => 'Not Found']);
                break;
        }
    }
}