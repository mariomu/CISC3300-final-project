<?php
/**
 * Base Model Class
 * 
 * This abstract base model provides common database functionality for all models
 * in the MVC architecture. It handles database connections, CRUD operations,
 * and query execution with proper error handling and logging.
 * 
 * Features:
 * - PDO database connection with environment configuration
 * - CRUD operations (Create, Read, Update, Delete)
 * - Prepared statement support for security
 * - Comprehensive error logging and handling
 * - Support for both socket and TCP database connections
 * 
 * 
 * @author Maia Munich
 * @version 1.0
 * @since 2025
 */

namespace app\models;

use PDO;
use PDOException;

class Model {
    /**
     * PDO database connection instance
     * @var PDO
     */
    protected $db;
    
    /**
     * Database table name for this model
     * @var string
     */
    protected $table;

    /**
     * Model constructor
     * 
     * Establishes a database connection using environment variables.
     * Supports both socket and TCP connections with comprehensive error handling.
     * 
     * @throws \Exception If database connection fails or configuration is incomplete
     */
    public function __construct() {
        try {
            // Log constructor initialization for debugging
            error_log("Model constructor started");
            error_log("Current working directory: " . getcwd());
            
            // Validate that all required environment variables are set
            $required_vars = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASS', 'DB_SOCKET'];
            $missing_vars = [];
            foreach ($required_vars as $var) {
                if (empty($_ENV[$var])) {
                    $missing_vars[] = $var;
                }
            }
            
            if (!empty($missing_vars)) {
                error_log("Missing required environment variables: " . implode(', ', $missing_vars));
                error_log("Current ENV vars: " . print_r($_ENV, true));
                throw new \Exception("Database configuration incomplete. Missing: " . implode(', ', $missing_vars));
            }

            // Extract database credentials from environment variables
            $host = $_ENV['DB_HOST'];
            $port = $_ENV['DB_PORT'];
            $dbname = $_ENV['DB_NAME'];
            $user = $_ENV['DB_USER'];
            $pass = $_ENV['DB_PASS'];
            $socket = $_ENV['DB_SOCKET'];

            // Log connection attempt for debugging
            error_log("Attempting database connection with settings:");
            error_log("Host: $host");
            error_log("Port: $port");
            error_log("Database: $dbname");
            error_log("Socket: $socket");
            error_log("User: $user");

            // Attempt socket connection first (more efficient for local connections)
            try {
                $dsn = "mysql:unix_socket=$socket;dbname=$dbname";
                error_log("Trying socket connection with DSN: $dsn");
                
                $this->db = new PDO(
                    $dsn,
                    $user,
                    $pass,
                    [
                        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                        PDO::ATTR_EMULATE_PREPARES => false
                    ]
                );
            } catch (PDOException $e) {
                // Fall back to TCP connection if socket connection fails
                error_log("Socket connection failed, trying TCP connection");
                $dsn = "mysql:host=$host;port=$port;dbname=$dbname";
                error_log("Trying TCP connection with DSN: $dsn");
                
                $this->db = new PDO(
                    $dsn,
                    $user,
                    $pass,
                    [
                        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                        PDO::ATTR_EMULATE_PREPARES => false
                    ]
                );
            }
            
            error_log("Database connection successful!");
            
            // Verify connection with a test query
            $this->db->query("SELECT 1");
            error_log("Test query successful");
            
        } catch (PDOException $e) {
            // Log detailed database connection errors
            error_log("Database Connection Error Details:");
            error_log("Message: " . $e->getMessage());
            error_log("Code: " . $e->getCode());
            error_log("File: " . $e->getFile());
            error_log("Line: " . $e->getLine());
            error_log("Trace: " . $e->getTraceAsString());
            throw new \Exception("Database connection failed: " . $e->getMessage());
        } catch (\Exception $e) {
            // Log configuration errors
            error_log("Configuration Error:");
            error_log("Message: " . $e->getMessage());
            error_log("File: " . $e->getFile());
            error_log("Line: " . $e->getLine());
            throw $e;
        }
    }

    /**
     * Execute a prepared SQL query with parameters
     * 
     * This method provides a secure way to execute database queries using
     * prepared statements to prevent SQL injection attacks.
     * 
     * @param string $sql The SQL query with placeholders
     * @param array $params Array of parameters to bind to the query
     * @return \PDOStatement The executed statement
     * @throws \Exception If the query execution fails
     */
    protected function query($sql, $params = []) {
        try {
            error_log("Executing SQL: " . $sql);
            error_log("Parameters: " . print_r($params, true));
            
            // Prepare and execute the statement
            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);
            
            error_log("Query executed successfully");
            return $stmt;
        } catch (PDOException $e) {
            error_log("Query Error: " . $e->getMessage());
            error_log("SQL: " . $sql);
            error_log("Parameters: " . print_r($params, true));
            throw new \Exception("Database query failed: " . $e->getMessage());
        }
    }

    /**
     * Find a single record by ID
     * 
     * Retrieves a single record from the database table using its primary key.
     * 
     * @param int $id The primary key value
     * @return array|null The record data or null if not found
     */
    public function find($id) {
        $sql = "SELECT * FROM {$this->table} WHERE id = ?";
        $result = $this->query($sql, [$id]);
        return $result->fetch();
    }

    /**
     * Retrieve all records from the table
     * 
     * Fetches all records from the database table with comprehensive error handling.
     * 
     * @return array Array of all records
     * @throws \Exception If the query fails
     */
    public function all() {
        try {
            error_log("Attempting to fetch all records from table: {$this->table}");
            $sql = "SELECT * FROM {$this->table}";
            $result = $this->query($sql)->fetchAll();
            error_log("Found " . count($result) . " records");
            return $result;
        } catch (\Exception $e) {
            error_log("Error in all() method: " . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Create a new record in the database
     * 
     * Inserts a new record into the database table using the provided data.
     * Uses prepared statements for security.
     * 
     * @param array $data Associative array of column names and values
     * @return int The ID of the newly created record
     */
    public function create($data) {
        $fields = array_keys($data);
        $values = array_values($data);
        $placeholders = str_repeat('?,', count($fields) - 1) . '?';
        
        $sql = "INSERT INTO {$this->table} (" . implode(',', $fields) . ") VALUES ($placeholders)";
        $this->query($sql, $values);
        return $this->db->lastInsertId();
    }

    /**
     * Update an existing record in the database
     * 
     * Updates a record in the database table using the provided data and ID.
     * 
     * @param int $id The primary key of the record to update
     * @param array $data Associative array of column names and new values
     * @return \PDOStatement The executed statement
     */
    public function update($id, $data) {
        $fields = array_keys($data);
        $values = array_values($data);
        $values[] = $id;
        
        $setClause = implode('=?,', $fields) . '=?';
        $sql = "UPDATE {$this->table} SET $setClause WHERE id = ?";
        
        return $this->query($sql, $values);
    }

    /**
     * Delete a record from the database
     * 
     * Removes a record from the database table using its primary key.
     * 
     * @param int $id The primary key of the record to delete
     * @return \PDOStatement The executed statement
     */
    public function delete($id) {
        $sql = "DELETE FROM {$this->table} WHERE id = ?";
        return $this->query($sql, [$id]);
    }
}