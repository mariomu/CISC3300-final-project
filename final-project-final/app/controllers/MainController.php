<?php
/**
 * Main Controller Class
 * 
 * This controller handles the main application routes including the homepage
 * and general application functionality. It extends the base Controller class
 * and provides methods for rendering the main application views.
 * 
 * Features:
 * - Homepage rendering and display
 * - 404 error page handling
 * - Basic application navigation
 *
 * @author Maia Munich
 * @version 1.0
 * @since 2025
 */

namespace app\controllers;

use app\core\Controller;

class MainController extends Controller {
    /**
     * Display the application homepage
     * 
     * Renders the main landing page of the art portfolio application.
     * This is typically the first page users see when visiting the site.
     */
    public function homepage() {
        $this->render('main/homepage');
    }

    /**
     * Display a 404 Not Found page
     * 
     * Renders the custom 404 error page when a requested route
     * cannot be found or doesn't exist.
     */
    public function notFound() {
        $this->render('404');
    }
}