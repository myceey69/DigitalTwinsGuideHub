# GuideHub AI Chatbot Setup

This document explains how to set up the AI chatbots after cloning the repository.

## 🔐 Security Notice

**All API keys and sensitive content are excluded from Git for security reasons.** The following files are protected by `.gitignore`:

- `config.js` - Contains API keys
- `*-pdf-content.js` - Contains extracted PDF content
- `*-chatbot.js` - Contains chatbot implementations

## 📋 Setup Instructions

### 1. API Configuration

Copy the example config file and add your API key:

```bash
cp config.example.js config.js
```

Edit `config.js` and replace `YOUR_GEMINI_API_KEY_HERE` with your actual API key:

```javascript
const API_CONFIG = {
  GEMINI_API_KEY: 'your_actual_api_key_here'
};
```

### 2. PDF Content Setup

Copy the example PDF content file:

```bash
cp pdf-content.example.js pdf-content.js
```

Edit `pdf-content.js` and replace the placeholder content with extracted text from each project's PDF report.

### 3. Main Chatbot Setup

Copy the main chatbot template:

```bash
cp chatbot.example.js chatbot.js
```

### 4. Project-Specific Chatbots

For each project, create the PDF content and chatbot files:

```bash
# Example for ShadeLA project
cp pdf-content.example.js shadela-pdf-content.js
cp project-chatbot.example.js shadela-chatbot.js
```

Edit each file:
- In `[project]-pdf-content.js`: Add only that project's PDF content to `PROJECT_PDF_CONTENT`
- In `[project]-chatbot.js`: Set `this.projectName` and customize the welcome message

## 🗂️ File Structure

```
guide_hub-main/
├── config.js                 # ❌ Hidden (API keys) - copy from config.example.js
├── pdf-content.js            # ❌ Hidden (All PDF content) - copy from pdf-content.example.js
├── chatbot.js                # ❌ Hidden (Main chatbot) - copy from chatbot.example.js
├── baldwin-pdf-content.js    # ❌ Hidden (Baldwin PDF only)
├── baldwin-chatbot.js        # ❌ Hidden (Baldwin chatbot)
├── pando-pdf-content.js      # ❌ Hidden (Pando PDF only)
├── pando-chatbot.js          # ❌ Hidden (Pando chatbot)
├── puhc-pdf-content.js       # ❌ Hidden (PUHC PDF only)
├── puhc-chatbot.js           # ❌ Hidden (PUHC chatbot)
├── reclamation-pdf-content.js # ❌ Hidden (Reclamation PDF only)
├── reclamation-chatbot.js     # ❌ Hidden (Reclamation chatbot)
├── shadela-pdf-content.js    # ❌ Hidden (ShadeLA PDF only)
├── shadela-chatbot.js        # ❌ Hidden (ShadeLA chatbot)
├── usgbc-pdf-content.js      # ❌ Hidden (USGBC PDF only)
├── usgbc-chatbot.js          # ❌ Hidden (USGBC chatbot)
├── config.example.js         # ✅ Safe to commit
├── pdf-content.example.js     # ✅ Safe to commit
├── chatbot.example.js        # ✅ Safe to commit
├── project-chatbot.example.js # ✅ Safe to commit
└── README-SETUP.md           # ✅ Safe to commit
```

## 🚀 Testing the Setup

After completing the setup:

1. Open the main `index.html` - should show the main chatbot with access to all projects
2. Open any project folder (e.g., `shadela/index.html`) - should show project-specific chatbot
3. Test by asking questions about the projects

## 🔧 Customization

### Changing the AI Model
Edit the API endpoint in any chatbot file:
```javascript
const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${this.apiKey}`, {
```

### Adjusting Response Length
Modify the prompt in `callGeminiAPI()`:
```javascript
IMPORTANT: Provide a brief, direct answer to the user's specific question. Use 2-3 sentences maximum.
```

## 🛡️ Security Best Practices

- ✅ API keys are in `.gitignore`
- ✅ PDF content files are in `.gitignore` 
- ✅ Chatbot implementations are in `.gitignore`
- ✅ Only template/example files are committed
- ✅ Use environment variables in production

## 📞 Support

If you encounter issues:

1. Check that all required files exist (copy from .example files)
2. Verify API key is correctly set in `config.js`
3. Ensure PDF content is properly extracted and formatted
4. Check browser console for JavaScript errors

## 🌐 Deployment

For production deployment:

1. Use environment variables for API keys instead of hardcoded values
2. Consider server-side API calls to hide API keys completely
3. Implement rate limiting and usage monitoring
4. Add error handling for API quota exceeded scenarios
