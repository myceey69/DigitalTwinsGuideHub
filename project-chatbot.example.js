// ========== Project-Specific AI Chatbot Template ==========
// This file shows the structure for individual project chatbots
// Copy this file to [project]-chatbot.js and customize for each project

class AIChatbot {
  constructor() {
    this.isOpen = false;
    this.isTyping = false;
    this.apiKey = API_CONFIG.GEMINI_API_KEY; // Loaded from config.js
    this.projectName = "[PROJECT NAME]"; // Customize: e.g., "ShadeLA", "Baldwin Hills"
    this.initElements();
    this.initEventListeners();
    this.addWelcomeMessage();
  }

  initElements() {
    this.chatbot = document.getElementById('chatbot');
    this.toggle = document.getElementById('chatbot-toggle');
    this.closeBtn = document.getElementById('chatbot-close');
    this.messagesContainer = document.getElementById('chatbot-messages');
    this.inputField = document.getElementById('chatbot-input-field');
    this.sendBtn = document.getElementById('chatbot-send');
  }

  initEventListeners() {
    this.toggle.addEventListener('click', () => this.open());
    this.closeBtn.addEventListener('click', () => this.close());
    this.sendBtn.addEventListener('click', () => this.sendMessage());
    this.inputField.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });
  }

  open() {
    this.isOpen = true;
    this.chatbot.classList.add('open');
    this.toggle.classList.add('hidden');
    this.inputField.focus();
  }

  close() {
    this.isOpen = false;
    this.chatbot.classList.remove('open');
    this.toggle.classList.remove('hidden');
  }

  addWelcomeMessage() {
    const welcomeMsg = `Hello! I'm your AI assistant for the ${this.projectName} project. I have detailed knowledge from the project's PDF report including:

• [Key Topic 1] - Brief description
• [Key Topic 2] - Brief description  
• [Key Topic 3] - Brief description
• [Key Topic 4] - Brief description

I can provide specific information about the ${this.projectName} findings and recommendations. What would you like to know?`;
    this.addMessage(welcomeMsg, 'ai');
  }

  addMessage(content, type = 'ai') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `chatbot-message ${type}`;
    messageDiv.textContent = content;
    this.messagesContainer.appendChild(messageDiv);
    this.scrollToBottom();
  }

  addTypingMessage() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chatbot-message typing';
    typingDiv.textContent = 'AI is thinking...';
    this.messagesContainer.appendChild(typingDiv);
    this.scrollToBottom();
    return typingDiv;
  }

  removeTypingMessage(typingDiv) {
    if (typingDiv && typingDiv.parentNode) {
      typingDiv.parentNode.removeChild(typingDiv);
    }
  }

  scrollToBottom() {
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }

  async sendMessage() {
    const message = this.inputField.value.trim();
    if (!message || this.isTyping) return;

    this.addMessage(message, 'user');
    this.inputField.value = '';
    this.isTyping = true;
    this.sendBtn.disabled = true;

    const typingDiv = this.addTypingMessage();

    try {
      const response = await this.callGeminiAPI(message);
      this.removeTypingMessage(typingDiv);
      this.addMessage(response, 'ai');
    } catch (error) {
      this.removeTypingMessage(typingDiv);
      this.addMessage('Sorry, I encountered an error. Please try again.', 'ai');
      console.error('Chatbot error:', error);
    } finally {
      this.isTyping = false;
      this.sendBtn.disabled = false;
    }
  }

  async callGeminiAPI(message) {
    const prompt = `You are an AI assistant specializing in the ${this.projectName} project. You have access to the detailed PDF report for this specific project. Use this information to provide accurate, CONCISE responses.

Project PDF Report Content:
${PROJECT_PDF_CONTENT}

User question: ${message}

IMPORTANT: Provide a brief, direct answer to the user's specific question. Use 2-3 sentences maximum. Focus only on what was asked. Do not provide extensive background or multiple sections unless specifically requested. If the question is not related to the ${this.projectName} project, briefly redirect to this project.`;

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        return data.candidates[0].content.parts[0].text;
      } else {
        throw new Error('Invalid API response structure');
      }
    } catch (error) {
      console.error('Gemini API error:', error);
      throw error;
    }
  }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new AIChatbot();
});
