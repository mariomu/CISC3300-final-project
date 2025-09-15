/**
 * Gallery JavaScript File
 * 
 * This file contains the advanced JavaScript functionality for the artwork gallery.
 * It handles dynamic content loading, filtering, image processing, and AJAX interactions
 * with the backend API for a seamless user experience.
 * 
 * Features:
 * - Dynamic gallery initialization and content loading
 * - Class-based artwork filtering with real-time updates
 * - Google Drive image URL processing and optimization
 * - Error handling for failed image loads
 * - AJAX API integration for data fetching
 * - Responsive UI updates and loading states
 * 
 * @author Maia Munich
 * @version 1.0
 * @since 2025
 */

// Wait for the DOM to be fully loaded before executing JavaScript
document.addEventListener('DOMContentLoaded', function() {
    /**
     * Gallery State Variables
     * 
     * These variables maintain the current state of the gallery and
     * provide references to key DOM elements.
     */
    const classButtons = document.querySelectorAll('.class-buttons .btn');
    const artworksContainer = document.getElementById('artworks-container');
    
    /**
     * Global Image Error Handler
     * 
     * This function is made globally available to handle image loading errors.
     * It provides detailed error information and creates user-friendly error displays.
     * 
     * @param {HTMLImageElement} imgElement - The image element that failed to load
     * @param {string} title - The title of the artwork for context
     */
    window.showImageError = function(imgElement, title) {
        // Log detailed error information for debugging
        console.group(`Image Error Details for "${title}"`);
        console.log('Image element:', imgElement);
        console.log('Source URL:', imgElement.src);
        console.log('Parent container:', imgElement.parentNode);
        console.groupEnd();

        // Create a styled error container
        const errorContainer = document.createElement('div');
        errorContainer.className = 'image-error-container';
        errorContainer.style.cssText = `
            padding: 20px;
            background-color: #f8d7da;
            border: 1px solid #dc3545;
            border-radius: 4px;
            text-align: center;
            color: #721c24;
            margin: 10px 0;
        `;
        
        // Add error message with artwork context
        errorContainer.innerHTML = `
            <p><strong>Error loading image for "${title}"</strong></p>
            <p>Please check the image URL or try again later.</p>
            <small style="font-family: monospace; word-break: break-all;">URL: ${imgElement.src}</small>
        `;
        
        // Replace the failed image with the error message
        imgElement.parentNode.replaceChild(errorContainer, imgElement);
    };

    /**
     * Class Filter Button Event Handlers
     * 
     * Sets up event listeners for class filter buttons to enable
     * real-time filtering of artworks by academic class or course.
     */
    classButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const className = this.getAttribute('data-class');
            console.log('Filtering by class:', className);
            
            // Show loading state while filtering
            artworksContainer.innerHTML = '<div class="text-center"><div class="spinner-border" role="status"><span class="visually-hidden">Loading...</span></div></div>';
            
            // Apply the filter
            filterArtworks('class', className);
            
            // Update button active states
            classButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
        });
    });

    /**
     * Artwork Filtering Function
     * 
     * Filters displayed artworks based on the specified criteria.
     * Supports filtering by class and other attributes with real-time updates.
     * 
     * @param {string} type - The type of filter to apply (e.g., 'class')
     * @param {string} value - The value to filter by
     */
    function filterArtworks(type, value) {
        const artworkCards = document.querySelectorAll('.artwork-card');
        let visibleCount = 0;

        console.log('Filtering with value:', value);

        // Process each artwork card
        artworkCards.forEach(card => {
            const cardValue = card.getAttribute(`data-${type}`);
            console.log('Card value:', cardValue);
            
            // Determine if this card should be visible
            if (value === 'All' || (cardValue && cardValue === value)) {
                card.style.display = 'block';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        console.log('Visible count:', visibleCount);

        // Handle empty results
        const noResultsMessage = document.getElementById('no-results-message');
        if (visibleCount === 0) {
            if (!noResultsMessage) {
                const message = document.createElement('div');
                message.id = 'no-results-message';
                message.className = 'alert alert-info text-center mt-4';
                message.textContent = 'No artworks found matching the selected filter.';
                document.querySelector('.artworks-grid').appendChild(message);
            }
        } else if (noResultsMessage) {
            noResultsMessage.remove();
        }
    }

    /**
     * Etsy Integration
     * 
     * Handles external links to Etsy listings, ensuring they open in new tabs
     * to maintain the user's place in the portfolio gallery.
     */
    const etsyLinks = document.querySelectorAll('.etsy-link');
    etsyLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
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
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    /**
     * Gallery Initialization Function
     * 
     * Initializes the gallery by fetching artwork data from the API
     * and rendering the gallery interface with class filters and artwork cards.
     */
    function initializeGallery() {
        // Show loading state while fetching data
        artworksContainer.innerHTML = '<div class="text-center"><div class="spinner-border" role="status"><span class="visually-hidden">Loading...</span></div></div>';

        // Fetch artworks and classes from the API
        $.ajax({
            url: '/api/artworks',
            type: 'GET',
            dataType: 'json',
            success: function(response) {
                console.log('API Response:', response);
                if (response.success && response.data) {
                    renderGallery(response.data);
                } else {
                    const errorMessage = response.error || 'Failed to load artworks';
                    console.error('API Error:', errorMessage);
                    showError(errorMessage);
                }
            },
            error: function(xhr, status, error) {
                console.error('AJAX Error:', {
                    status: status,
                    error: error,
                    response: xhr.responseText
                });
                showError('Error loading artworks. Please try again later.');
            }
        });
    }

    /**
     * Gallery Rendering Function
     * 
     * Renders the complete gallery interface including class filter buttons
     * and artwork cards. Handles Google Drive image URL processing and
     * creates interactive elements for each artwork.
     * 
     * @param {Object} data - The gallery data containing artworks and classes
     */
    function renderGallery(data) {
        console.log('Rendering gallery with data:', data);
        const { artworks, classes } = data;
        
        // Render class filter buttons
        const classButtonsContainer = document.getElementById('class-buttons-container');
        if (!classButtonsContainer) {
            console.error('Class buttons container not found');
            return;
        }
        
        // Create "All" button for showing all artworks
        classButtonsContainer.innerHTML = '<a href="#" class="btn btn-outline-secondary me-2 mb-2 active" data-class="All">All</a>';
        
        // Create buttons for each class
        if (Array.isArray(classes)) {
            classes.forEach(className => {
                if (className) {
                    const button = document.createElement('a');
                    button.href = '#';
                    button.className = 'btn btn-outline-secondary me-2 mb-2';
                    button.setAttribute('data-class', className);
                    button.textContent = className;
                    classButtonsContainer.appendChild(button);
                }
            });
        } else {
            console.error('Classes is not an array:', classes);
        }

        // Validate and render artworks
        if (!Array.isArray(artworks)) {
            console.error('Artworks is not an array:', artworks);
            showError('Invalid artwork data received');
            return;
        }

        artworksContainer.innerHTML = '';
        if (artworks.length === 0) {
            artworksContainer.innerHTML = '<div class="alert alert-info">No artworks found.</div>';
            return;
        }

        // Process and render each artwork
        artworks.forEach(artwork => {
            const artworkCard = document.createElement('div');
            artworkCard.className = 'artwork-card';
            artworkCard.setAttribute('data-class', artwork.class_name || '');

            // Process Google Drive image URLs for better performance
            let imageUrl = artwork.image_url;
            console.log(`Processing image for artwork "${artwork.title}":`, {
                originalUrl: imageUrl,
                isGoogleDrive: imageUrl.includes('drive.google.com')
            });

            if (imageUrl.includes('drive.google.com')) {
                // Extract file ID from various Google Drive URL formats
                let fileId = null;
                
                // Support multiple Google Drive URL formats
                const format1 = imageUrl.match(/\/file\/d\/([^/]+)/);
                const format2 = imageUrl.match(/\/d\/([^/]+)/);
                const format3 = imageUrl.match(/id=([^&]+)/);
                
                fileId = format1?.[1] || format2?.[1] || format3?.[1];
                
                if (fileId) {
                    // Use Google Drive thumbnail API for better performance
                    imageUrl = `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;
                    console.log('Transformed Google Drive URL:', {
                        from: artwork.image_url,
                        to: imageUrl,
                        fileId: fileId
                    });
                } else {
                    console.error('Failed to extract Google Drive file ID:', {
                        url: imageUrl,
                        attemptedPatterns: [
                            '/file/d/[ID]',
                            '/d/[ID]',
                            'id=[ID]'
                        ]
                    });
                }
            }

            artworkCard.innerHTML = `
                <div class="artwork-image">
                    <img src="${imageUrl}" 
                         alt="${artwork.title}" 
                         onerror="showImageError(this, '${artwork.title.replace(/'/g, "\\'")}')"
                         onload="console.log('Successfully loaded image for:', '${artwork.title.replace(/'/g, "\\'")}')"
                         style="max-width: 100%; height: auto; display: block; margin: 0 auto;"
                         referrerpolicy="no-referrer">
                </div>
                <div class="artwork-info">
                    <h3>${artwork.title}</h3>
                    ${artwork.class_name ? `<p class="class-tag">${artwork.class_name}</p>` : ''}
                    <p>${artwork.description || ''}</p>
                    <p>
                        <small>
                            Medium: ${artwork.medium || 'Not specified'}<br>
                            Dimensions: ${artwork.dimensions || 'Not specified'}
                        </small>
                    </p>
                    ${artwork.price ? `<p><strong>Price: $${parseFloat(artwork.price).toFixed(2)}</strong></p>` : ''}
                    <div class="artwork-actions">
                        <a href="/artworks/${artwork.id}" class="btn">View Details</a>
                        ${artwork.etsy_url ? `<a href="${artwork.etsy_url}" class="btn ms-2 etsy-link" target="_blank">Buy on Etsy</a>` : ''}
                    </div>
                </div>
            `;

            artworksContainer.appendChild(artworkCard);
        });

        // Reattach event listeners
        attachEventListeners();
    }

    /**
     * Error Display Function
     * 
     * Displays error messages to the user with retry functionality.
     * Used when API calls fail or data cannot be loaded.
     * 
     * @param {string} message - The error message to display
     */
    function showError(message) {
        artworksContainer.innerHTML = `
            <div class="alert alert-danger">
                ${message}
                <button class="btn btn-sm btn-outline-danger ms-2" onclick="initializeGallery()">Retry</button>
            </div>
        `;
    }

    /**
     * Event Listener Attachment Function
     * 
     * Reattaches event listeners to dynamically created elements.
     * This is necessary because dynamically created elements don't
     * automatically inherit event listeners from their parent elements.
     */
    function attachEventListeners() {
        // Reattach class filter button listeners
        document.querySelectorAll('.class-buttons .btn').forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                const className = this.getAttribute('data-class');
                filterArtworks('class', className);
                
                // Update active state
                document.querySelectorAll('.class-buttons .btn').forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
            });
        });

        // Reattach Etsy link listeners
        document.querySelectorAll('.etsy-link').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                window.open(this.href, '_blank');
            });
        });
    }

    /**
     * Initialize the gallery when the page loads
     * 
     * This is the main entry point that starts the gallery initialization
     * process when the DOM is ready.
     */
    initializeGallery();
}); 