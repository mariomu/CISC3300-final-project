<?php
/**
 * Artwork Controller Class
 * 
 * This controller handles all artwork-related functionality including display,
 * management, and API endpoints. It manages the interaction between the artwork
 * model and views, providing both web page rendering and JSON API responses.
 * 
 * Features:
 * - Artwork gallery display and filtering
 * - Individual artwork detail pages
 * - RESTful API endpoints for AJAX requests
 * - Class-based artwork organization
 * - Error handling and logging
 * 
 * 
 * @author Maia Munich
 * @version 1.0
 * @since 2025
 */
namespace app\controllers;

use app\models\Artwork;
use app\views\View;

class ArtworkController {
    /**
     * Artwork model instance for database operations
     * @var Artwork
     */
    private $artwork;
    
    /**
     * View instance for rendering templates
     * @var View
     */
    private $view;

    /**
     * ArtworkController constructor
     * 
     * Initializes the controller by creating instances of the Artwork model
     * and View class for handling artwork operations and rendering.
     */
    public function __construct() {
        $this->artwork = new Artwork();
        $this->view = new View();
    }

    /**
     * Display the main artwork gallery
     * 
     * Renders the main gallery page showing all artworks with filtering options.
     * This is the primary page for browsing the art portfolio.
     */
    public function index() {
        $artworks = $this->artwork->all();
        $this->view->render('artworks/gallery', ['artworks' => $artworks]);
    }

    /**
     * Display a single artwork detail page
     * 
     * Shows detailed information about a specific artwork including
     * description, medium, dimensions, and pricing information.
     * 
     * @param int $id The artwork ID to display
     */
    public function show($id) {
        $artwork = $this->artwork->find($id);
        if ($artwork) {
            $this->view->render('artworks/show', ['artwork' => $artwork]);
        } else {
            $this->view->render('404');
        }
    }

    /**
     * Display the artwork creation form
     * 
     * Renders a form for creating new artwork entries.
     * This would typically be used in an admin interface.
     */
    public function create() {
        $this->view->render('artworks/create');
    }

    /**
     * Display artworks filtered by class/course
     * 
     * Shows artworks that belong to a specific academic class or course.
     * Useful for organizing artwork by academic context.
     * 
     * @param string $class The class/course name to filter by
     */
    public function getArtworksByClass($class) {
        $artworks = $this->artwork->getByClass($class);
        $this->view->render('artworks/class', [
            'class' => $class,
            'artworks' => $artworks
        ]);
    }

    /**
     * Display the main gallery with class filtering
     * 
     * Renders the gallery page with both artworks and available class filters.
     * This method provides data for the JavaScript-powered gallery interface.
     */
    public function gallery() {
        $artworks = $this->artwork->all();
        $classes = $this->artwork->getUniqueClasses();
        
        $this->view->render('artworks/gallery', [
            'classes' => $classes,
            'artworks' => $artworks
        ]);
    }

    /**
     * Display artworks filtered by class (placeholder method)
     * 
     * This method is used by the routing system for class-based filtering.
     * The actual filtering logic is handled by JavaScript on the client side.
     * 
     * @param string $className The class name to filter by
     */
    public function byClass($className) {
        $this->view->render('artworks/class');
    }

    /**
     * API endpoint: Get all artworks and classes
     * 
     * Provides a JSON API endpoint for retrieving all artworks and available
     * class filters. Used by the JavaScript gallery for dynamic content loading.
     * 
     * @return void Outputs JSON response
     */
    public function getArtworksApi() {
        header('Content-Type: application/json');
        try {
            error_log("getArtworksApi called");
            
            // Fetch all artworks from the database
            error_log("Fetching all artworks...");
            $artworks = $this->artwork->all();
            error_log("Artworks fetched: " . print_r($artworks, true));
            
            // Fetch unique class names for filtering
            error_log("Fetching unique classes...");
            $classes = $this->artwork->getUniqueClasses();
            error_log("Classes fetched: " . print_r($classes, true));

            // Prepare the API response
            $response = [
                'success' => true,
                'data' => [
                    'artworks' => $artworks,
                    'classes' => $classes
                ]
            ];
            error_log("Sending response: " . json_encode($response));
            echo json_encode($response);
        } catch (\Exception $e) {
            // Handle errors and return appropriate error response
            error_log("Error in getArtworksApi: " . $e->getMessage());
            error_log("Stack trace: " . $e->getTraceAsString());
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'error' => 'Failed to fetch artworks: ' . $e->getMessage()
            ]);
        }
    }

    /**
     * API endpoint: Get a single artwork by ID
     * 
     * Provides a JSON API endpoint for retrieving detailed information
     * about a specific artwork by its ID.
     * 
     * @param int $id The artwork ID to retrieve
     * @return void Outputs JSON response
     */
    public function getArtworkApi($id) {
        header('Content-Type: application/json');
        try {
            $artwork = $this->artwork->find($id);
            if (!$artwork) {
                // Return 404 if artwork not found
                http_response_code(404);
                echo json_encode([
                    'success' => false,
                    'error' => 'Artwork not found'
                ]);
                return;
            }

            // Return successful response with artwork data
            echo json_encode([
                'success' => true,
                'data' => $artwork
            ]);
        } catch (\Exception $e) {
            // Handle errors and return appropriate error response
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'error' => 'Failed to fetch artwork: ' . $e->getMessage()
            ]);
        }
    }
} 