<?php
/**
 * View Class
 * 
 * This class handles the rendering of view templates in the MVC architecture.
 * It provides a simple interface for loading and displaying view files with
 * data extraction capabilities.
 * 
 * Features:
 * - Template file loading (.php and .html support)
 * - Data extraction into view scope
 * - Error handling for missing templates
 * - Flexible file extension support
 * 
 * @author Maia Munich
 * @version 1.0
 * @since 2025
 */

namespace app\views;

class View {
    /**
     * Render a view template with optional data
     * 
     * This method loads and renders view templates, supporting both PHP and HTML
     * file formats. It extracts data variables into the view scope for use in
     * the template.
     * 
     * @param string $view The view name (without extension)
     * @param array $data Associative array of data to pass to the view
     * @throws \Exception If the view file is not found
     */
    public function render($view, $data = []) {
        // Extract data array into individual variables for the view
        extract($data);
        
        // Build file paths for both PHP and HTML templates
        $phpFile = __DIR__ . "/../views/{$view}.php";
        $htmlFile = __DIR__ . "/../views/{$view}.html";
        
        // Try PHP template first, then HTML template
        if (file_exists($phpFile)) {
            require_once $phpFile;
        } elseif (file_exists($htmlFile)) {
            require_once $htmlFile;
        } else {
            throw new \Exception("View file not found: {$view}");
        }
    }
} 