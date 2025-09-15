<?php
/**
 * Artwork Model Class
 * 
 * This model handles all database operations related to artworks in the portfolio.
 * It extends the base Model class and provides specific functionality for managing
 * artwork data including validation, filtering, and CRUD operations.
 * 
 * Features:
 * - Artwork CRUD operations with validation
 * - Class-based filtering and organization
 * - Data validation and sanitization
 * - Support for academic and personal artwork categorization
 * - Integration with external services (Etsy, Google Drive)
 * 
 * @author Maia Munich
 * @version 1.0
 * @since 2025
 */

namespace app\models;

use PDO;
use PDOException;

class Artwork extends Model {
    /**
     * Database table name for artworks
     * @var string
     */
    protected $table = 'artworks';
    
    /**
     * Fields that are allowed to be mass-assigned
     * @var array
     */
    protected $fillable = [
        'title',
        'class_name',
        'image_url',
        'description',
        'medium',
        'dimensions',
        'price',
        'etsy_url'
    ];

    /**
     * Artwork model constructor
     * 
     * Initializes the artwork model by calling the parent constructor
     * to establish database connection.
     */
    public function __construct() {
        parent::__construct();
    }

    /**
     * Get all artworks (alias for all() method)
     * 
     * @return array Array of all artwork records
     */
    public function getAll() {
        return $this->all();
    }

    /**
     * Get artwork by ID (alias for find() method)
     * 
     * @param int $id The artwork ID
     * @return array|null The artwork data or null if not found
     */
    public function getById($id) {
        return $this->find($id);
    }

    /**
     * Get artworks filtered by class/course name
     * 
     * Retrieves all artworks that belong to a specific academic class or course.
     * This is useful for organizing artwork by academic context.
     * 
     * @param string $class The class/course name to filter by
     * @return array Array of artworks matching the class
     */
    public function getByClass($class) {
        $sql = "SELECT * FROM {$this->table} WHERE class_name = :class_name";
        $stmt = $this->db->prepare($sql);
        $stmt->execute(['class_name' => $class]);
        return $stmt->fetchAll(\PDO::FETCH_ASSOC);
    }

    /**
     * Get all unique class names from artworks
     * 
     * Retrieves a list of all distinct class names that have artworks,
     * excluding null values. Used for filtering and organization.
     * 
     * @return array Array of unique class names
     */
    public function getClasses() {
        $sql = "SELECT DISTINCT class_name FROM {$this->table} WHERE class_name IS NOT NULL ORDER BY class_name ASC";
        $result = $this->query($sql);
        return $result->fetchAll(\PDO::FETCH_COLUMN);
    }

    /**
     * Get a list of unique, non-null class names
     * 
     * Similar to getClasses() but with additional filtering to exclude
     * empty strings. This method is used specifically for the gallery
     * filtering functionality.
     * 
     * @return array Array of unique, non-empty class names
     */
    public function getUniqueClasses() {
        $sql = "SELECT DISTINCT class_name FROM {$this->table} WHERE class_name IS NOT NULL AND class_name != ''";
        $stmt = $this->db->prepare($sql);
        $stmt->execute();
        return $stmt->fetchAll(\PDO::FETCH_COLUMN);
    }

    /**
     * Validate artwork data before database operations
     * 
     * Performs comprehensive validation on artwork data including required fields,
     * URL format validation, price validation, and dimension format checking.
     * 
     * @param array $data The artwork data to validate
     * @return array|true Returns array of errors or true if validation passes
     */
    public function validate($data) {
        $errors = [];

        // Validate required fields
        if (empty($data['title'])) {
            $errors['title'] = 'Title is required';
        }

        if (empty($data['image_url'])) {
            $errors['image_url'] = 'Image URL is required';
        }

        // Validate URL format for image and Etsy URLs
        if (!empty($data['image_url']) && !filter_var($data['image_url'], FILTER_VALIDATE_URL)) {
            $errors['image_url'] = 'Invalid image URL format';
        }

        if (!empty($data['etsy_url']) && !filter_var($data['etsy_url'], FILTER_VALIDATE_URL)) {
            $errors['etsy_url'] = 'Invalid Etsy URL format';
        }

        // Validate price format if provided
        if (!empty($data['price']) && !is_numeric($data['price'])) {
            $errors['price'] = 'Price must be a number';
        }

        // Validate dimensions format if provided (e.g., "18x24 inches" or "50x50 cm")
        if (!empty($data['dimensions']) && !preg_match('/^\d+(\.\d+)?\s*x\s*\d+(\.\d+)?\s*(in|cm)$/i', $data['dimensions'])) {
            $errors['dimensions'] = 'Dimensions must be in format: "width x height in" or "width x height cm"';
        }

        return empty($errors) ? true : $errors;
    }

    /**
     * Create a new artwork record with validation
     * 
     * Creates a new artwork in the database after validating the input data.
     * Returns success status and the new record ID or validation errors.
     * 
     * @param array $data The artwork data to create
     * @return array Result array with success status, ID, or errors
     */
    public function createArtwork($data) {
        // Validate the data before creating
        if ($errors = $this->validate($data)) {
            if ($errors !== true) {
                return ['success' => false, 'errors' => $errors];
            }
        }

        // Prepare the SQL insert statement
        $sql = "INSERT INTO {$this->table} (title, class_name, image_url, description, medium, dimensions, price, etsy_url) 
                VALUES (:title, :class_name, :image_url, :description, :medium, :dimensions, :price, :etsy_url)";
        
        $stmt = $this->db->prepare($sql);
        $success = $stmt->execute([
            'title' => $data['title'],
            'class_name' => $data['class_name'] ?? null,
            'image_url' => $data['image_url'],
            'description' => $data['description'] ?? null,
            'medium' => $data['medium'] ?? null,
            'dimensions' => $data['dimensions'] ?? null,
            'price' => $data['price'] ?? null,
            'etsy_url' => $data['etsy_url'] ?? null
        ]);

        return [
            'success' => $success,
            'id' => $success ? $this->db->lastInsertId() : null
        ];
    }

    /**
     * Update an existing artwork record with validation
     * 
     * Updates an artwork in the database after validating the input data.
     * Returns success status or validation errors.
     * 
     * @param int $id The artwork ID to update
     * @param array $data The updated artwork data
     * @return array Result array with success status or errors
     */
    public function updateArtwork($id, $data) {
        // Validate the data before updating
        if ($errors = $this->validate($data)) {
            if ($errors !== true) {
                return ['success' => false, 'errors' => $errors];
            }
        }

        // Prepare the SQL update statement
        $sql = "UPDATE {$this->table} 
                SET title = :title, 
                    class_name = :class_name, 
                    image_url = :image_url, 
                    description = :description, 
                    medium = :medium, 
                    dimensions = :dimensions, 
                    price = :price, 
                    etsy_url = :etsy_url 
                WHERE id = :id";
        
        $stmt = $this->db->prepare($sql);
        $success = $stmt->execute([
            'id' => $id,
            'title' => $data['title'],
            'class_name' => $data['class_name'] ?? null,
            'image_url' => $data['image_url'],
            'description' => $data['description'] ?? null,
            'medium' => $data['medium'] ?? null,
            'dimensions' => $data['dimensions'] ?? null,
            'price' => $data['price'] ?? null,
            'etsy_url' => $data['etsy_url'] ?? null
        ]);

        return ['success' => $success];
    }

    /**
     * Delete an artwork record
     * 
     * Removes an artwork from the database by its ID.
     * 
     * @param int $id The artwork ID to delete
     * @return bool True if deletion was successful
     */
    public function deleteArtwork($id) {
        $sql = "DELETE FROM {$this->table} WHERE id = ?";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([$id]);
    }

    /**
     * Find artworks by a specific column value
     * 
     * Generic method to find artworks based on any column value.
     * Useful for custom filtering beyond the standard methods.
     * 
     * @param string $column The column name to search in
     * @param mixed $value The value to search for
     * @return array Array of matching artworks
     */
    public function where($column, $value) {
        $sql = "SELECT * FROM {$this->table} WHERE {$column} = ?";
        return $this->query($sql, [$value])->fetchAll();
    }
} 