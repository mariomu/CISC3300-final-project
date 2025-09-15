<?php
/**
 * Contact Controller Class
 * 
 * This controller handles contact form functionality and commission request processing.
 * It manages the interaction between commission requests and provides both web page
 * rendering and API endpoints for form submission.
 * 
 * Features:
 * - Contact form display and processing
 * - Commission request handling and validation
 * - JSON API endpoints for AJAX form submission
 * - Data sanitization and error handling
 * - Integration with commission model for data persistence
 * @author Maia Munich
 * @version 1.0
 * @since 2025
 */

namespace app\controllers;

use app\core\Controller;
use app\models\Commission;

class ContactController extends Controller {
    /**
     * Commission model instance for database operations
     * @var Commission
     */
    private $commissionModel;

    /**
     * ContactController constructor
     * 
     * Initializes the controller by creating an instance of the Commission model
     * for handling commission request data operations.
     * 
     * @throws \Exception If model initialization fails
     */
    public function __construct() {
        try {
            $this->commissionModel = new Commission();
        } catch (\Exception $e) {
            error_log("Error initializing ContactController: " . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Display the contact form page
     * 
     * Renders the contact form where potential clients can submit
     * commission requests with their details and requirements.
     */
    public function index() {
        $this->render('contact');
    }

    /**
     * Process commission request submission
     * 
     * Handles POST requests from the contact form, validates the submitted data,
     * and creates a new commission request in the database. Returns JSON response
     * for AJAX form submissions.
     * 
     * @return void Outputs JSON response
     */
    public function submit() {
        try {
            // Get the raw POST data from the request
            $rawData = file_get_contents('php://input');
            error_log("Received raw data: " . $rawData);
            
            // Decode the JSON data
            $data = json_decode($rawData, true);
            error_log("Decoded data: " . print_r($data, true));
            
            // Validate that JSON decoding was successful
            if (!$data) {
                error_log("Failed to decode JSON data");
                $this->json(['error' => 'Invalid JSON data'], 400);
                return;
            }

            // Check for required fields
            $requiredFields = ['name', 'email', 'description'];
            $missingFields = [];
            foreach ($requiredFields as $field) {
                if (empty($data[$field])) {
                    $missingFields[] = $field;
                }
            }

            // Return error if required fields are missing
            if (!empty($missingFields)) {
                error_log("Missing required fields: " . implode(', ', $missingFields));
                $this->json(['error' => 'Missing required fields: ' . implode(', ', $missingFields)], 400);
                return;
            }

            // Save the commission request to the database
            $commissionId = $this->commissionModel->createCommission($data);
            
            if ($commissionId) {
                error_log("Commission created successfully with ID: " . $commissionId);
                $this->json([
                    'message' => 'Commission request received successfully',
                    'commission_id' => $commissionId
                ]);
            } else {
                error_log("Failed to save commission - no ID returned");
                $this->json(['error' => 'Failed to save commission request'], 500);
            }
        } catch (\Exception $e) {
            // Handle any errors that occur during processing
            error_log("Error in submit method: " . $e->getMessage());
            error_log("Stack trace: " . $e->getTraceAsString());
            $this->json(['error' => 'An error occurred while processing your request: ' . $e->getMessage()], 500);
        }
    }
} 