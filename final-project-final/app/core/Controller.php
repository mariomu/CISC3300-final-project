<?php
/**
 * Base Controller Class
 * 
 * This abstract base controller provides common functionality for all controllers
 * in the MVC architecture. It handles view rendering, JSON responses, and redirects.
 * 
 * Features:
 * - View rendering with data extraction
 * - JSON API response handling
 * - HTTP redirects
 * - Error handling and status codes
 * 
 * @author Maia Munich
 * @version 1.0
 * @since 2025
 */

namespace app\core;

class Controller {
    /**
     * Render a view template with optional data
     * 
     * This method handles the rendering of view templates, supporting both
     * HTML and PHP view files. It extracts data variables into the view scope
     * and includes the appropriate template file.
     * 
     * @param string $view The view name (without extension)
     * @param array $data Associative array of data to pass to the view
     * @throws \Exception If the view file is not found
     */
    protected function render($view, $data = []) {
        // Extract data array into individual variables for the view
        extract($data);
        
        // Build the view file path
        $viewPath = __DIR__ . "/../views/{$view}";
        
        // Check for HTML template first, then PHP template
        if (file_exists($viewPath . '.html')) {
            require_once $viewPath . '.html';
        } else if (file_exists($viewPath . '.php')) {
            require_once $viewPath . '.php';
        } else {
            throw new \Exception("View file not found: {$view}");
        }
    }

    /**
     * Send a JSON response with optional HTTP status code
     * 
     * This method is used for API endpoints to return JSON data
     * with proper HTTP headers and status codes.
     * 
     * @param mixed $data The data to encode as JSON
     * @param int $statusCode HTTP status code (default: 200)
     */
    protected function json($data, $statusCode = 200) {
        http_response_code($statusCode);
        header('Content-Type: application/json');
        echo json_encode($data);
        exit;
    }

    /**
     * Redirect to a different URL
     * 
     * Sends an HTTP redirect response to the client's browser.
     * This terminates the current request and redirects to the specified URL.
     * 
     * @param string $url The URL to redirect to
     */
    protected function redirect($url) {
        header("Location: {$url}");
        exit;
    }
} 