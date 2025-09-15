<?php
/**
 * Commission Model Class
 * 
 * This model handles all database operations related to commission requests
 * from potential clients. It extends the base Model class and provides
 * functionality for managing commission data including validation and creation.
 * 
 * Features:
 * - Commission request creation and management
 * - Data validation and sanitization
 * - Status tracking for workflow management
 * - Comprehensive error handling and logging
 * 
 *
 * @author Maia Munich
 * @version 1.0
 * @since 2025
 */

namespace app\models;

class Commission extends Model {
    /**
     * Database table name for commissions
     * @var string
     */
    protected $table = 'commissions';

    /**
     * Commission model constructor
     * 
     * Initializes the commission model by calling the parent constructor
     * to establish database connection. Includes error handling for
     * connection issues.
     * 
     * @throws \Exception If database connection fails
     */
    public function __construct() {
        try {
            parent::__construct();
        } catch (\Exception $e) {
            error_log("Error in Commission constructor: " . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Create a new commission request
     * 
     * Processes and stores a new commission request from a potential client.
     * Includes data validation, sanitization, and comprehensive error handling.
     * 
     * @param array $data The commission request data containing:
     *                    - name: Client's full name (required)
     *                    - email: Client's email address (required)
     *                    - description: Detailed commission requirements (required)
     * @return int The ID of the newly created commission request
     * @throws \Exception If validation fails or database operation fails
     */
    public function createCommission($data) {
        try {
            error_log("Creating commission with data: " . print_r($data, true));
            
            // Validate that all required fields are present
            if (empty($data['name']) || empty($data['email']) || empty($data['description'])) {
                error_log("Missing required fields in commission data");
                throw new \Exception("Missing required fields");
            }

            // Sanitize and prepare the data for database insertion
            $validatedData = [
                'name' => htmlspecialchars($data['name']),           // Sanitize HTML characters
                'email' => htmlspecialchars($data['email']),         // Sanitize HTML characters
                'description' => htmlspecialchars($data['description']), // Sanitize HTML characters
                'created_at' => date('Y-m-d H:i:s'),               // Set creation timestamp
                'status' => 'pending'                               // Set default status
            ];

            error_log("Validated commission data: " . print_r($validatedData, true));

            // Create the commission record using the parent class method
            $id = $this->create($validatedData);
            error_log("Commission created with ID: " . $id);
            return $id;

        } catch (\Exception $e) {
            // Log detailed error information for debugging
            error_log("Error creating commission: " . $e->getMessage());
            error_log("Stack trace: " . $e->getTraceAsString());
            throw $e;
        }
    }
} 