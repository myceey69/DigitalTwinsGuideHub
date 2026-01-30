// ========== AI Chatbot Template ==========
// This file shows the structure for the main GuideHub chatbot
// Copy this file to chatbot.js and add your API configuration

class AIChatbot {
  constructor() {
    this.isOpen = false;
    this.isTyping = false;
    this.apiKey = API_CONFIG.GEMINI_API_KEY; // Loaded from config.js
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
    const welcomeMsg = `Hello! I'm your AI assistant for GuideHub with access to detailed PDF reports for all digital twins projects. I can provide comprehensive information about:

• **Baldwin** - 6-Mile Corridor land context and infrastructure
• **Pando** - Environmental and social resilience assessment  
• **PUHC** - PUEDE Alleys architecture and urban design
• **Reclamation** - Site 2 ecosystem restoration
• **ShadeLA** - Urban heat island transformation
• **USGBC** - Altadena fire rebuild recovery

I have detailed information from each project's PDF report including findings, recommendations, and analysis. What would you like to know?`;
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
    const context = this.getDetailedProjectContext();
    const prompt = `You are an AI assistant for GuideHub, a digital twins project platform. You have access to detailed PDF reports for each project. Use this comprehensive information to provide accurate, detailed responses about the projects.

Available Projects and Their Detailed Reports:

${context}

User question: ${message}

Please provide a helpful and detailed response using the specific information from the project reports. If the question is about a specific project, reference the detailed findings, recommendations, and analysis from that project's PDF report. If the question is not related to the projects, politely redirect the conversation to the available projects.`;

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

  getDetailedProjectContext() {
    return PROJECTS.map(project => {
      const pdfContent = PDF_CONTENT[project.id] || 'No PDF content available';
      return `
=== ${project.name.toUpperCase()} (${project.badge}) ===
BASIC INFO:
Description: ${project.description}
Added: ${project.added}
PDF Report: ${project.pdf ? 'Available' : 'Not available'}

DETAILED PDF REPORT CONTENT:
${pdfContent}

---
`.trim();
    }).join('\n\n');
  }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new AIChatbot();
});
