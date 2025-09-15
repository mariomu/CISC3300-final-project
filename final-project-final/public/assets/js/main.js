/**
 * Main JavaScript File
 * 
 * This file contains the core JavaScript functionality for the art portfolio application.
 * It handles general UI interactions, form submissions, and user experience enhancements.
 * 
 * Features:
 * - Class-based artwork filtering
 * - Artwork detail modal handling
 * - Etsy integration for external links
 * - Smooth scrolling for navigation
 * - Event delegation and DOM manipulation
 * 
 * @author Maia Munich
 * @version 1.0
 * @since 2025
 */

// Wait for the DOM to be fully loaded before executing JavaScript
document.addEventListener('DOMContentLoaded', function() {
    /**
     * Class Filter Functionality
     * 
     * Handles the class-based filtering form that allows users to filter
     * artworks by academic class or course.
     */
    const classFilter = document.getElementById('classFilter');
    if (classFilter) {
        classFilter.addEventListener('submit', function(e) {
            e.preventDefault(); // Prevent default form submission
            
            // Get the selected class name from the form
            const className = document.getElementById('class').value;
            
            if (className) {
                // Redirect to the filtered view with URL encoding
                window.location.href = `/artworks/class/${encodeURIComponent(className)}`;
            } else {
                // If no class selected, show all artworks
                window.location.href = '/artworks';
            }
        });
    }

    /**
     * Artwork Card Click Handling
     * 
     * Makes artwork cards clickable to navigate to individual artwork detail pages.
     * Excludes clicks on action buttons to prevent conflicts.
     */
    const artworkCards = document.querySelectorAll('.artwork-card');
    artworkCards.forEach(card => {
        card.addEventListener('click', function(e) {
            // Don't trigger navigation if clicking on action buttons
            if (!e.target.closest('.view-details')) {
                const artworkId = this.dataset.id;
                if (artworkId) {
                    // Navigate to the artwork detail page
                    window.location.href = `/artworks/${artworkId}`;
                }
            }
        });
    });

    /**
     * Etsy Integration
     * 
     * Handles external links to Etsy listings, opening them in new tabs
     * to maintain the user's place in the portfolio.
     */
    const etsyLinks = document.querySelectorAll('.etsy-link');
    etsyLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault(); // Prevent default link behavior
            
            // Open Etsy link in a new tab
            const etsyUrl = this.href;
            window.open(etsyUrl, '_blank');
        });
    });

    /**
     * Smooth Scrolling for Anchor Links
     * 
     * Provides smooth scrolling behavior for internal navigation links
     * that use anchor tags (e.g., #section).
     */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault(); // Prevent default anchor behavior
            
            // Find the target element
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                // Smoothly scroll to the target element
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
}); 