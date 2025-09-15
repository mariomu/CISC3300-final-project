-- =====================================================
-- Art Portfolio Database Schema
-- =====================================================
-- 
-- This SQL file contains the complete database schema for the Art Portfolio application.
-- It creates the necessary tables and populates them with sample data for development.
-- 
-- Database Features:
-- - Artwork management with detailed metadata
-- - Commission request tracking system
-- - Proper indexing and constraints
-- - UTF-8 character support for international content
-- 
-- @author Maia Munich
-- @version 1.0
-- @since 2025
-- =====================================================

-- Create the main database for the art portfolio application
CREATE DATABASE IF NOT EXISTS art_portfolio;
USE art_portfolio;

-- =====================================================
-- Artworks Table
-- =====================================================
-- 
-- This table stores all artwork information including:
-- - Basic artwork details (title, description, medium)
-- - Academic context (class/course information)
-- - Commercial information (pricing, Etsy links)
-- - Technical specifications (dimensions, image URLs)
-- - Timestamps for creation and updates
-- 
-- Design Considerations:
-- - Uses InnoDB engine for ACID compliance and foreign key support
-- - UTF-8 character set for international character support
-- - Flexible pricing with DECIMAL for precise monetary values
-- - Optional fields allow for incomplete artwork information
-- =====================================================

CREATE TABLE IF NOT EXISTS artworks (
    id INT AUTO_INCREMENT PRIMARY KEY,                    -- Unique identifier for each artwork
    title VARCHAR(255) NOT NULL,                         -- Artwork title (required)
    class_name VARCHAR(255),                              -- Academic class/course name (optional)
    image_url VARCHAR(255) NOT NULL,                     -- URL to artwork image (required)
    description TEXT,                                    -- Detailed artwork description (optional)
    medium VARCHAR(255),                                  -- Art medium used (e.g., "Acrylic on Canvas")
    dimensions VARCHAR(255),                              -- Physical dimensions (e.g., "18x24 inches")
    price DECIMAL(10,2),                                 -- Price in USD (optional, supports up to $99,999,999.99)
    etsy_url VARCHAR(255),                               -- Link to Etsy listing (optional)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,      -- When the record was created
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP  -- When the record was last updated
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Commissions Table
-- =====================================================
-- 
-- This table manages commission requests from potential clients:
-- - Client contact information (name, email)
-- - Commission details and requirements
-- - Status tracking for workflow management
-- - Timestamps for request tracking
-- 
-- Design Considerations:
-- - Status enum ensures data integrity for workflow states
-- - Email validation should be handled at application level
-- - Description field allows for detailed commission requirements
-- - Default status is 'pending' for new requests
-- =====================================================

CREATE TABLE IF NOT EXISTS commissions (
    id INT AUTO_INCREMENT PRIMARY KEY,                    -- Unique identifier for each commission request
    name VARCHAR(255) NOT NULL,                           -- Client's full name (required)
    email VARCHAR(255) NOT NULL,                          -- Client's email address (required)
    description TEXT NOT NULL,                             -- Detailed commission requirements (required)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,       -- When the commission was requested
    status ENUM('pending', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending'  -- Current status of the commission
);

-- =====================================================
-- Sample Data Population
-- =====================================================
-- 
-- This section populates the artworks table with sample data for development and demonstration.
-- The data includes various types of artwork from different academic classes and personal projects.
-- 
-- Data Categories:
-- - Academic artwork from art classes (VART-2545, VART-1180, VART-1150)
-- - Personal projects and independent work
-- - Various mediums: Acrylic, Mixed Media, Ink, Posca markers
-- - Different price points and dimensions
-- - Google Drive image URLs for external image hosting
-- 
-- Note: In production, image URLs should be optimized and stored locally or on a CDN
-- =====================================================

INSERT INTO artworks (title, class_name, image_url, description, medium, dimensions, price) VALUES
-- Academic artwork from VART-2545 (Advanced Painting)
('Camping in the Mountains', 'VART-2545', 'https://drive.google.com/file/d/1kqMFeyLU9JTJgCnpd_wdTfPN0s1j1j9A/view', 'A landscape painting of a tent in the mountains. ', 'Acrylic on Canvas', '11x14 inches', 50.00),
('Shattered Thoughts', 'VART-2545', 'https://drive.google.com/file/d/1d8iIBcj7ZMYdQDWXGYTD1SoQs6YrBTUM/view', 'A piece about the struggles of the human mind. ', 'Mixed Media', '18x24 inches', 155.00),
('Licks of color', 'VART-2545', 'https://drive.google.com/file/d/1S8q8jyOkbLMVZA-w1pKN87DeEh1tsdh2/view', 'A mixed media abstract piece with a splash of color', 'Mixed Media', '11x14 inches', 50.00),
('Abyss', 'VART-2545', 'https://drive.google.com/file/d/1wQiNZOUNfHF8AeFzFJ5d4uvA9oyu-s2x/view', 'Is it bed sheets? Or is it the abyss in my mind? ', 'Acrylic and Plaster on Canvas', '18x24 inches', 175.00),
('CISC', 'VART-2545', 'https://drive.google.com/file/d/1KipXQ1-V3vEcBvUsS2lhiN8_Hz76p1rU/view', 'Color and Code, can you decipher the code? ', 'Acrylic paint, Posca markers on Paper', '18x24 inches', 90.00),
('A Pool of Happiness', 'VART-2545', 'https://drive.google.com/file/d/1w-Snxj-JnFjB6YFouAR5NW8fGfojm1xu/view', 'Look and you tell me what you see', 'Acrylic on Canvas', '18x24 inches', 150.00),
('Do I Overshare?', 'VART-2545', 'https://drive.google.com/file/d/1USKf_vcxuF71ZMec1nCV7GYaOqGW54Pi/view', 'A painting about the need to overshare', 'Acrylic on Paper', '18x24 inches', 150.00),

-- Personal projects and independent work
('Dinoman', 'Personal', 'https://drive.google.com/file/d/1KsUFG3PDkAQmrSvPu6-z33W9JhKiplUl/view', 'My little dino man ', 'Posca Marker on Canvas', '7x5 inches', 50.00),
('My Eyes Reveal', 'Personal', 'https://drive.google.com/file/d/1I59T4q3S7aMWpFBJ5FD72slo0jCbonqz/view', 'The emotions reflected in my eyes', 'Acrylic on Canvas', '18x24 inches', 200.00),
('Hummingbird', 'Personal', 'https://drive.google.com/file/d/1lU1Vmvvrub7Wwh4ew27SXVDbopzaJxtg/view', 'A piece about death and what comes after', 'Acrylic on Canvas', '11x14 inches', 80.00),

-- Academic artwork from VART-1180 (Intermediate Painting)
('Lost', 'VART-1180', 'https://drive.google.com/file/d/1y-e8EFR3jNYW14_9lWmpGygKDTrI6ECc/view', 'Navigating the New York Subway system ', 'Acrylic on Canvas', '24x20 inches', 250.00),
('A Mans Mind is His Misery', 'VART-1180', 'https://drive.google.com/file/d/1Xd-BJQ6ecNo6byk1jTFXevPYst6qojqF/view', 'An abstract painting ', 'Acrylic on Unstretched  Canvas', '50x50 inches', 200.00),
('My Mess', 'VART-1180', 'https://drive.google.com/file/d/1s92dTp26oAfE8Yvg8R6rrrMtYnuwgC8p/view', 'A painting of the miscellaneous ', 'Acrylic on Canvas', '14x18 inches', 150.00),

-- Academic artwork from VART-1150 (Drawing)
('Find My Heart', 'VART-1150', 'https://drive.google.com/file/d/1XqHX2f76ZeVfXOkdbiOnqFt_JlzZvABR/view', 'A drawing about the different forms of love', 'Ink on Paper', '18x24 inches', 150.00);


