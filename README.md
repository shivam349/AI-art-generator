# 🎨 AI Art Generator

A modern, full-stack web application for generating AI artwork using Hugging Face Stable Diffusion API.

## ✨ Features

- **🎯 Simple & Intuitive Interface**: Clean, modern UI built with Tailwind CSS
- **🚀 Fast Generation**: Generate stunning AI images using Stable Diffusion v1.5
- **🔒 Secure**: API key stored securely on the backend (never exposed to frontend)
- **📥 Download Support**: Save your generated artwork
- **⚡ Real-time Feedback**: Loading states and error handling
- **📱 Responsive Design**: Works on desktop, tablet, and mobile
- **🎭 Beautiful UX**: Gradient backgrounds, smooth animations, and modern design

## 🛠️ Tech Stack

### Frontend
- **HTML5**: Semantic markup
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Vanilla JavaScript**: No dependencies, pure ES6 code

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Lightweight web framework
- **Axios**: HTTP client for API requests
- **dotenv**: Environment variable management
- **CORS**: Cross-Origin Resource Sharing support

## 📋 Prerequisites

Before you start, ensure you have:

1. **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
2. **Hugging Face Account** - [Sign up free](https://huggingface.co/)
3. **Hugging Face API Token** - [Get it here](https://huggingface.co/settings/tokens)

## 🚀 Quick Start

### 1. Clone or Setup the Project

```bash
# Navigate to project directory
cd AI-art-generator

# Install dependencies
npm install
```

### 2. Get Your API Key

1. Go to [Hugging Face Settings](https://huggingface.co/settings/tokens)
2. Click "New token"
3. Set permissions to "Read" (for inference)
4. Create the token and copy it

### 3. Configure Environment Variables

Create a `.env` file in the root directory (copy from `.env.example`):

```bash
cp .env.example .env
```

Then edit `.env` and replace `your_huggingface_token_here` with your actual Hugging Face token:

```env
# .env
HUGGINGFACE_API_KEY=hf_your_actual_token_here
PORT=3000
```

⚠️ **Important**: Never commit `.env` to version control. It's already in `.gitignore`.

### 4. Start the Server

```bash
# Development mode with auto-reload
npm run dev

# Or production mode
npm start
```

You should see:
```
╔══════════════════════════════════════╗
║   🤖 AI Art Generator Server         ║
║   Server running on port 3000        ║
║   Open http://localhost:3000         ║
╚══════════════════════════════════════╝
```

### 5. Open in Browser

Navigate to: **http://localhost:3000**

## 📖 Usage

1. **Enter a prompt**: Describe the artwork you want to generate
2. **Click Generate**: Press the button or use Ctrl+Enter (Cmd+Enter on Mac)
3. **Wait**: The server will call the AI API (may take 30-60 seconds)
4. **View Result**: Your generated image will display
5. **Download**: Save your artwork with the download button
6. **Create More**: Use the "Create New Image" button for another attempt

### 💡 Tips for Better Results

- ✓ **Be specific**: "A serene mountain landscape at sunset" vs "landscape"
- ✓ **Include style**: "oil painting", "3D render", "watercolor", "digital art"
- ✓ **Add mood**: "dramatic", "peaceful", "whimsical", "dark and moody"
- ✓ **Specify composition**: "wide angle", "close-up", "aerial view"
- ✓ **Example**: "A futuristic cyberpunk city at night, neon lights reflecting on wet streets, ultra detailed, 4K quality"

## 🏗️ Project Structure

```
AI-art-generator/
├── server.js                 # Express backend server
├── package.json              # Project dependencies
├── .env.example              # Environment variables template
├── .gitignore                # Git ignore configuration
├── README.md                 # This file
└── public/
    ├── index.html            # Main HTML page with Tailwind CSS
    └── app.js                # Frontend JavaScript (Vanilla JS)
```

## 🔐 Security Architecture

### How It Works

1. **Frontend** (app.js):
   - Collects user prompt
   - Sends prompt to backend `/api/generate-image`
   - **Never handles API keys**

2. **Backend** (server.js):
   - Receives prompt from frontend
   - Adds Hugging Face API token from `.env` to request
   - Calls Hugging Face Stable Diffusion API
   - Converts image to base64 data URL
   - Returns result to frontend
   - **API token never exposed to browser**

### Security Best Practices Implemented

✅ API token stored in `.env` (not in code)
✅ API token loaded server-side only
✅ CORS configured for security
✅ Input validation for prompts
✅ Error messages sanitized
✅ `.env` excluded from git
✅ Image processing on backend (no direct API calls from frontend)

## 📡 API Endpoints

### GET `/api/health`
Health check endpoint
```bash
curl http://localhost:3000/api/health
```

### POST `/api/generate-image`
Generate an AI image

**Request:**
```json
{
  "prompt": "A beautiful sunset over the ocean"
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": "https://api.example.com/image.png"
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "Prompt cannot be empty"
}
```

## 🚨 Error Handling

The application handles various error scenarios:

| Error | Cause | Solution |
|-------|-------|----------|
| "HUGGINGFACE_API_KEY not found" | Missing `.env` file | Create `.env` with your HF token |
| "Prompt cannot be empty" | No prompt entered | Enter a description |
| "Rate limit exceeded" | Too many requests | Wait a few minutes and try again |
| "Request timeout" or "Model is loading" | Model takes time to load | Try again in 30-60 seconds |
| "Cannot reach the server" | Backend not running | Run `npm start` or `npm run dev` |

## 🧪 Testing

### Test the Backend
```bash
curl -X POST http://localhost:3000/api/generate-image \
  -H "Content-Type: application/json" \
  -d '{"prompt":"A beautiful cat"}'
```

### Test the Frontend
1. Open browser DevTools (F12)
2. Check Console for logs
3. Try generating an image
4. Check Network tab to see requests

## 📊 Console Logs

The application provides helpful console logs:

**Frontend logs:**
- ✨ Frontend loaded successfully
- 🎨 AI Art Generator initialized
- 💡 Tips for using the app

**Backend logs:**
- 🤖 Server startup message
- 🎨 Image generation requests
- ✅ Successful generations
- ❌ Errors with details

## 🔧 Troubleshooting

### "Cannot find module 'express'"
```bash
npm install
```

### "HUGGINGFACE_API_KEY not found in .env"
- Create a `.env` file in the root directory
- Add: `HUGGINGFACE_API_KEY=your_token_here`
- Get your token from: https://huggingface.co/settings/tokens
- Restart the server

### "Cannot reach the server"
- Ensure the server is running: `npm start`
- Check if port 3000 is already in use
- Try: `npm run dev`

### "Request timeout" or "Model is loading"
- Hugging Face models need to load on first use (can take 30-60 seconds)
- Try the request again after waiting
- Model will be faster on subsequent requests

### API returns errors
- Verify your Hugging Face token is correct in `.env`
- Check your Hugging Face account is active
- Make sure you have free API access available
- Try a different/simpler prompt

## 🎓 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Fetch API Guide](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [Hugging Face API Docs](https://huggingface.co/docs/hub/api)
- [Stable Diffusion Model](https://huggingface.co/runwayml/stable-diffusion-v1-5)

## 📝 Code Comments

The codebase is thoroughly commented:
- **server.js**: Backend logic with detailed comments
- **app.js**: Frontend functions with JSDoc documentation
- **index.html**: HTML structure clearly labeled

## 🚀 Production Deployment

### Steps to Deploy

1. **Environment Setup**
   ```bash
   # In production server
   NODE_ENV=production
   HUGGINGFACE_API_KEY=your_production_token
   PORT=8080
   ```

2. **Recommended Hosting**
   - Vercel, Heroku, Railway, or DigitalOcean
   - Need platform that supports Node.js

3. **Pre-deployment Checklist**
   - [ ] `.env` file created with Hugging Face API token
   - [ ] `npm install` run successfully
   - [ ] `npm start` works locally
   - [ ] All `.env` variables are set
   - [ ] CORS settings configured for your domain

4. **Example Heroku Deployment**
   ```bash
   heroku create your-app-name
   heroku config:set HUGGINGFACE_API_KEY=your_token
   git push heroku main
   ```

## 📄 License

MIT License - Feel free to use this project for personal and commercial purposes

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## ⭐ Show Your Support

If you found this project helpful, please give it a star! ⭐

## 📞 Support

Need help? Check:
1. [Troubleshooting Section](#-troubleshooting)
2. Console logs (F12 in browser)
3. Server terminal output
4. [Hugging Face Documentation](https://huggingface.co/docs)
5. [Stable Diffusion Model Card](https://huggingface.co/runwayml/stable-diffusion-v1-5)

---

**Made with ❤️ using Hugging Face Stable Diffusion API**