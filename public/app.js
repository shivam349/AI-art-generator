/**
 * AI Art Generator - Frontend JavaScript
 * Handles user interactions and API communication with the backend
 * The backend securely manages the API key - no sensitive data in frontend
 */

// ============================================================================
// DOM Elements
// ============================================================================

const promptInput = document.getElementById('prompt');
const generateBtn = document.getElementById('generateBtn');
const btnText = document.getElementById('btnText');
const btnLoader = document.getElementById('btnLoader');

const statusContainer = document.getElementById('statusContainer');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const loadingMessage = document.getElementById('loadingMessage');
const successMessage = document.getElementById('successMessage');

const imageContainer = document.getElementById('imageContainer');
const generatedImage = document.getElementById('generatedImage');
const displayedPrompt = document.getElementById('displayedPrompt');
const downloadBtn = document.getElementById('downloadBtn');
const newImageBtn = document.getElementById('newImageBtn');

// ============================================================================
// State Management
// ============================================================================

let isGenerating = false;
let lastImageData = null;

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Hide all status messages
 */
function hideAllMessages() {
  errorMessage.classList.add('hidden');
  loadingMessage.classList.add('hidden');
  successMessage.classList.add('hidden');
}

/**
 * Show error message
 * @param {string} message - Error message to display
 */
function showError(message) {
  hideAllMessages();
  errorText.textContent = message;
  errorMessage.classList.remove('hidden');
  console.error('Error:', message);
}

/**
 * Show loading state
 */
function showLoading() {
  hideAllMessages();
  loadingMessage.classList.remove('hidden');
}

/**
 * Show success message
 */
function showSuccess() {
  hideAllMessages();
  successMessage.classList.remove('hidden');
}

/**
 * Update button state during loading
 * @param {boolean} loading - Whether currently loading
 */
function updateButtonState(loading) {
  isGenerating = loading;
  generateBtn.disabled = loading;
  
  if (loading) {
    generateBtn.classList.add('opacity-75', 'cursor-not-allowed');
    btnText.classList.add('hidden');
    btnLoader.classList.remove('hidden');
  } else {
    generateBtn.classList.remove('opacity-75', 'cursor-not-allowed');
    btnText.classList.remove('hidden');
    btnLoader.classList.add('hidden');
  }
}

/**
 * Validate prompt input
 * @returns {string|null} Error message or null if valid
 */
function validatePrompt(prompt) {
  if (!prompt || prompt.trim().length === 0) {
    return 'Please enter a prompt to generate an image';
  }
  
  if (prompt.length > 500) {
    return 'Prompt is too long (max 500 characters)';
  }
  
  return null;
}

/**
 * Hide image container
 */
function hideImageContainer() {
  imageContainer.classList.add('hidden');
  lastImageData = null;
}

/**
 * Display generated image
 * @param {Object} imageData - Image data from API response
 * @param {string} prompt - The prompt used to generate the image
 */
function displayImage(imageData, prompt) {
  // Store image data for download functionality
  lastImageData = imageData;
  displayedPrompt.textContent = prompt;
  
  // Handle different response formats from the API
  let imageUrl = null;
  
  // If response is a direct URL
  if (typeof imageData === 'string') {
    imageUrl = imageData;
  }
  // If response is an object with image URL or data
  else if (imageData.image) {
    imageUrl = imageData.image;
  }
  else if (imageData.url) {
    imageUrl = imageData.url;
  }
  else if (imageData.image_url) {
    imageUrl = imageData.image_url;
  }
  else if (imageData.data) {
    imageUrl = imageData.data;
  }
  
  if (!imageUrl) {
    console.error('Unexpected API response format:', imageData);
    showError('Image was generated but could not be displayed. Please try again.');
    return;
  }
  
  generatedImage.src = imageUrl;
  generatedImage.onload = () => {
    imageContainer.classList.remove('hidden');
    showSuccess();
  };
  
  generatedImage.onerror = () => {
    showError('Failed to load the generated image. The URL might be invalid.');
  };
}

// ============================================================================
// API Communication
// ============================================================================

/**
 * Call backend API to generate image
 * Backend proxy keeps the API key secure
 * @param {string} prompt - Image description
 */
async function generateImage(prompt) {
  try {
    // Validate input
    const validationError = validatePrompt(prompt);
    if (validationError) {
      showError(validationError);
      return;
    }
    
    // Hide previous results
    hideImageContainer();
    hideAllMessages();
    
    // Show loading state
    updateButtonState(true);
    showLoading();
    
    console.log('Sending request to generate image for prompt:', prompt);
    
    // Call backend API (API key is secure on backend)
    const response = await fetch('/api/generate-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt: prompt.trim()
      })
    });
    
    const data = await response.json();
    
    // Handle API errors
    if (!data.success || !response.ok) {
      const errorMsg = data.error || 'Failed to generate image. Please try again.';
      showError(errorMsg);
      updateButtonState(false);
      return;
    }
    
    // Display generated image
    displayImage(data.data, prompt.trim());
    updateButtonState(false);
    
  } catch (error) {
    console.error('Network or unexpected error:', error);
    
    let errorMsg = 'Failed to connect to the server. Please check your connection.';
    
    if (error.message === 'Failed to fetch') {
      errorMsg = 'Cannot reach the server. Make sure it is running on http://localhost:3000';
    }
    
    showError(errorMsg);
    updateButtonState(false);
  }
}

/**
 * Download the generated image
 */
function downloadImage() {
  if (!lastImageData || !generatedImage.src) {
    showError('No image to download');
    return;
  }
  
  // Create temporary link and trigger download
  const a = document.createElement('a');
  a.href = generatedImage.src;
  a.download = `ai-art-${Date.now()}.png`;
  
  // For CORS images, we might need a different approach
  if (lastImageData.includes('http') && !generatedImage.src.includes('blob')) {
    // Open in new tab as fallback
    window.open(generatedImage.src, '_blank');
    return;
  }
  
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Reset form for creating a new image
 */
function createNewImage() {
  hideImageContainer();
  hideAllMessages();
  promptInput.value = '';
  promptInput.focus();
  updateButtonState(false);
}

// ============================================================================
// Event Listeners
// ============================================================================

/**
 * Generate button click handler
 */
generateBtn.addEventListener('click', () => {
  if (!isGenerating) {
    generateImage(promptInput.value);
  }
});

/**
 * Allow Enter key to generate image (Ctrl+Enter in textarea)
 */
promptInput.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    if (!isGenerating) {
      generateImage(promptInput.value);
    }
  }
});

/**
 * Download button click handler
 */
downloadBtn.addEventListener('click', downloadImage);

/**
 * New image button click handler
 */
newImageBtn.addEventListener('click', createNewImage);

// ============================================================================
// Initialization
// ============================================================================

/**
 * Initialize application on page load
 */
window.addEventListener('DOMContentLoaded', () => {
  console.log('🎨 AI Art Generator initialized');
  console.log('💡 Tip: Use Ctrl+Enter to generate image quickly');
  
  // Check backend health
  fetch('/api/health')
    .then(res => res.json())
    .then(data => console.log('✅ Backend connected:', data.status))
    .catch(() => console.warn('⚠️ Backend connection check failed'));
  
  // Focus on prompt input
  promptInput.focus();
});

console.log('✨ Frontend loaded successfully');
