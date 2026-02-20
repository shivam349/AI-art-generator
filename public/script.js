import { puter } from 'https://cdn.jsdelivr.net/npm/@heyputer/puter.js/+esm';

const form = document.getElementById('generatorForm');
const promptInput = document.getElementById('prompt');
const modelInput = document.getElementById('model');
const authBtn = document.getElementById('authBtn');
const downloadBtn = document.getElementById('downloadBtn');
const generateBtn = document.getElementById('generateBtn');
const buttonText = document.getElementById('buttonText');
const buttonSpinner = document.getElementById('buttonSpinner');
const statusText = document.getElementById('statusText');
const loadingBox = document.getElementById('previewLoading');
const img = document.getElementById('img');
const errorBox = document.getElementById('error');

let isGenerating = false;
let currentUser = null;

function setLoading(loading) {
  isGenerating = loading;
  generateBtn.disabled = loading;
  buttonSpinner.classList.toggle('hidden', !loading);
  buttonText.textContent = loading ? 'Generating...' : 'Generate Image';
  loadingBox.classList.toggle('hidden', !loading);
  statusText.textContent = loading ? 'Generating image...' : '';
}

function setError(message = '') {
  errorBox.textContent = message;
  errorBox.classList.toggle('hidden', !message);
}

function updateAuthButton() {
  authBtn.textContent = currentUser ? `Hi, ${currentUser.username} (Sign Out)` : 'Sign In';
}

async function syncAuthState() {
  try {
    if (puter.auth.isSignedIn()) {
      currentUser = await puter.auth.getUser();
      statusText.textContent = `Signed in as ${currentUser.username}`;
    } else {
      currentUser = null;
      statusText.textContent = '';
    }
  } catch {
    currentUser = null;
    statusText.textContent = '';
  }

  updateAuthButton();
}

async function handleAuth() {
  try {
    setError('');

    if (puter.auth.isSignedIn()) {
      await puter.auth.signOut();
      currentUser = null;
      statusText.textContent = 'Signed out';
    } else {
      currentUser = await puter.auth.signIn();
      statusText.textContent = `Signed in as ${currentUser.username}`;
    }

    updateAuthButton();
  } catch (error) {
    setError(error?.message || 'Authentication failed');
  }
}

async function gen() {
  if (isGenerating) {
    return;
  }

  const prompt = promptInput.value.trim();
  const model = modelInput.value;

  if (!prompt) {
    setError('Please enter a prompt');
    return;
  }

  setError('');
  downloadBtn.classList.add('hidden');
  img.classList.remove('is-visible');
  img.classList.add('hidden');

  setLoading(true);

  try {
    const image = await puter.ai.txt2img(prompt, { model });
    const url = image?.src;

    if (!url) {
      throw new Error('Image generation returned an empty result');
    }

    img.onload = () => {
      setLoading(false);
      img.classList.remove('hidden');
      downloadBtn.classList.remove('hidden');
      requestAnimationFrame(() => {
        img.classList.add('is-visible');
      });
    };

    img.onerror = () => {
      setLoading(false);
      setError('Failed to load generated image.');
    };

    img.src = url;
  } catch (error) {
    setLoading(false);
    setError(error?.message || 'Generation failed. Please try again.');
  }
}

async function downloadImage() {
  if (!img.src) {
    return;
  }

  const response = await fetch(img.src);
  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ai-image-${Date.now()}.png`;
  link.click();
  window.URL.revokeObjectURL(url);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  gen();
});

authBtn.addEventListener('click', handleAuth);
downloadBtn.addEventListener('click', downloadImage);

window.gen = gen;
promptInput.focus();
syncAuthState();
