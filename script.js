// GuideHub - Enhanced Project Hub
// Place this /mainhub folder next to your project folders.

const PROJECTS = [
  {
    id: 'pando',
    name: 'Pando',
    path: 'pando/index.html',
    pdf: 'pando/report.pdf',
    badge: 'Project',
    description: 'Overview of key demographic, environmental, and resilience characteristics of Census Tract 1397.02 as the primary Pando Populus site',
    added: '2026-01-23'
  },
  {
    id: 'baldwin',
    name: 'Baldwin',
    path: 'baldwin/index.html',
    pdf: 'baldwin/report.pdf',
    badge: 'Project',
    description: 'Overview of corridor context, key findings, and recommendations for interdisciplinary resilience planning',
    added: '2026-01-23'
  },
  {
    id: 'puhc',
    name: 'PUHC',
    path: 'puhc/index.html',
    pdf: 'puhc/report.pdf',
    badge: 'Project',
    description: 'Overview of Florence-Firestone census tracts, key environmental stressors, vulnerable populations, and the PUHC PUEDE Alleys architecture framework',
    added: '2026-01-23'
  },
  {
    id: 'reclamation',
    name: 'Reclamation',
    path: 'reclamation/index.html',
    pdf: 'reclamation/report.pdf',
    badge: 'Project',
    description: 'Overview of Reclamation Site 2s critical context, prioritized climate challenges, and integrated ecosystem solutions for adaptive mitigation',
    added: '2026-01-23'
  },
  {
    id: 'usgbc',
    name: 'USGBC',
    path: 'usgbc/index.html',
    pdf: 'usgbc/report.pdf',
    badge: 'Project',
    description: 'Overview of the fire’s impact on Altadena, key recovery goals, and the value of a resilient, equitable, and community-driven rebuild.',
    added: '2026-01-23'
  },
  {
    id: 'shadela',
    name: 'ShadeLA',
    path: 'shadela/index.html',
    pdf: 'shadela/report.pdf',
    badge: 'Project',
    description: 'Overview of extreme UHI conditions (LST 111.5–113.8°F, 98–99% canopy deficits) across Census Tracts 5351.01, 2430, 2382, and 2240.10 affecting 23,188 residents',
    added: '2026-01-23'
  }
];

// ========== Particle Background ==========
class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.particleCount = 60;
    this.mouse = { x: 0, y: 0 };
    
    this.resize();
    this.init();
    this.animate();
    
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
  }
  
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
  
  init() {
    this.particles = [];
    for (let i = 0; i < this.particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.2
      });
    }
  }
  
  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.particles.forEach((p, i) => {
      // Update position
      p.x += p.vx;
      p.y += p.vy;
      
      // Wrap around edges
      if (p.x < 0) p.x = this.canvas.width;
      if (p.x > this.canvas.width) p.x = 0;
      if (p.y < 0) p.y = this.canvas.height;
      if (p.y > this.canvas.height) p.y = 0;
      
      // Mouse interaction
      const dx = this.mouse.x - p.x;
      const dy = this.mouse.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 150) {
        const force = (150 - dist) / 150;
        p.x -= dx * force * 0.02;
        p.y -= dy * force * 0.02;
      }
      
      // Draw particle
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(0, 255, 136, ${p.opacity})`;
      this.ctx.fill();
      
      // Draw connections
      for (let j = i + 1; j < this.particles.length; j++) {
        const p2 = this.particles[j];
        const dx = p2.x - p.x;
        const dy = p2.y - p.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 120) {
          this.ctx.beginPath();
          this.ctx.strokeStyle = `rgba(0, 255, 136, ${0.15 * (1 - distance / 120)})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.moveTo(p.x, p.y);
          this.ctx.lineTo(p2.x, p2.y);
          this.ctx.stroke();
        }
      }
    });
    
    requestAnimationFrame(() => this.animate());
  }
}

// Initialize particles
const particleCanvas = document.getElementById('particles');
if (particleCanvas) {
  new ParticleSystem(particleCanvas);
}

// ========== UI State ==========
let activeTag = null;
let sortMode = 'name';

const $ = (sel) => document.querySelector(sel);
const grid = $('#grid');
const search = $('#search');
const sort = $('#sort');
const chips = $('#chips');
const stats = $('#stats');
const projectCount = $('#projectCount');

// ========== Helper Functions ==========
function uniqTags(projects) {
  const s = new Set();
  projects.forEach(p => (p.tags || []).forEach(t => s.add(String(t).toLowerCase())));
  return [...s].sort((a, b) => a.localeCompare(b));
}

function normalize(str) {
  return String(str || '').toLowerCase().trim();
}

function matches(p, q) {
  if (!q) return true;
  const hay = [p.name, p.description, (p.tags || []).join(' '), p.badge, p.id].join(' ');
  return normalize(hay).includes(normalize(q));
}

function tagMatches(p) {
  if (!activeTag) return true;
  return (p.tags || []).map(t => normalize(t)).includes(normalize(activeTag));
}

function sortProjects(list) {
  const arr = [...list];
  if (sortMode === 'recent') {
    arr.sort((a, b) => {
      const da = Date.parse(a.added || '') || 0;
      const db = Date.parse(b.added || '') || 0;
      return db - da;
    });
    return arr;
  }
  arr.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  return arr;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// ========== Render Functions ==========
function renderChips() {
  const tags = uniqTags(PROJECTS);
  chips.innerHTML = '';
  
  //const all = document.createElement('div');
  //all.className = 'chip' + (activeTag === null ? ' active' : '');
  //all.textContent = 'All';
  //all.addEventListener('click', () => {
    //activeTag = null;
    //render();
  //});
  //chips.appendChild(all);

  tags.forEach(t => {
    const el = document.createElement('div');
    el.className = 'chip' + (normalize(activeTag) === normalize(t) ? ' active' : '');
    el.textContent = t;
    el.addEventListener('click', () => {
      activeTag = t;
      render();
    });
    chips.appendChild(el);
  });
}

function createCard(p) {
  const el = document.createElement('article');
  el.className = 'card';

  const top = document.createElement('div');
  top.className = 'cardTop';

  const left = document.createElement('div');
  const name = document.createElement('div');
  name.className = 'name';
  name.textContent = p.name || p.id;

  const badge = document.createElement('div');
  badge.className = 'badge';
  badge.textContent = p.badge || 'Project';

  left.appendChild(name);
  top.appendChild(left);
  top.appendChild(badge);

  const desc = document.createElement('div');
  desc.className = 'desc';
  desc.textContent = p.description || '';

  const tags = document.createElement('div');
  tags.className = 'tags';
  (p.tags || []).forEach(t => {
    const tg = document.createElement('span');
    tg.className = 'tag';
    tg.textContent = String(t);
    tg.title = 'Filter by tag';
    tg.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      activeTag = String(t);
      render();
    });
    tags.appendChild(tg);
  });

  const actions = document.createElement('div');
  actions.className = 'actions';

  const open = document.createElement('a');
  open.className = 'btn';
  open.href = p.path;
  open.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
      <polyline points="15 3 21 3 21 9"></polyline>
      <line x1="10" y1="14" x2="21" y2="3"></line>
    </svg>
    Open
  `;

  // Download button (only if p.pdf provided)
  const download = document.createElement('a');
  download.className = 'btn secondary';
  download.href = p.pdf || '#';
  download.setAttribute('download', '');
  download.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
    Download PDF
  `;

  actions.appendChild(open);
  if (p.pdf) actions.appendChild(download);

  el.appendChild(top);
  el.appendChild(desc);
  if ((p.tags || []).length) el.appendChild(tags);
  el.appendChild(actions);

  // Click card to open
  el.addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A' && !e.target.closest('.tag')) {
      window.location.href = p.path;
    }
  });

  return el;
}

function renderStats(visibleCount) {
  const total = PROJECTS.length;
  const active = activeTag ? `${activeTag}` : 'All tags';
  const q = normalize(search.value);

  stats.innerHTML = '';
  const rows = [
    { label: 'Showing', value: `${visibleCount} / ${total}` },
    //{ label: 'Filter', value: active },
    { label: 'Search', value: q ? `"${search.value}"` : '—' },
    { label: 'Sort', value: sortMode === 'recent' ? 'Recent First' : 'Name A→Z' }
  ];
  
  rows.forEach(r => {
    const row = document.createElement('div');
    row.className = 'statRow';
    row.innerHTML = `
      <div class="statLabel">${escapeHtml(r.label)}</div>
      <div class="statValue">${escapeHtml(r.value)}</div>
    `;
    stats.appendChild(row);
  });
}

function render() {
  // Update chips
  renderChips();

  // Filter and sort
  const q = search.value || '';
  let list = PROJECTS.filter(p => matches(p, q)).filter(tagMatches);
  list = sortProjects(list);

  // Update project count badge
  if (projectCount) {
    projectCount.textContent = list.length;
  }

  // Render grid
  grid.innerHTML = '';
  if (!list.length) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.innerHTML = `
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin: 0 auto 16px; opacity: 0.3;">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
      <div style="font-size: 1.1rem; margin-bottom: 8px;">No projects found</div>
      <div style="opacity: 0.7;">Try clearing your search or selecting <b>All</b> tags</div>
    `;
    grid.appendChild(empty);
  } else {
    list.forEach(p => grid.appendChild(createCard(p)));
  }

  // Update stats
  renderStats(list.length);
}

// ========== Event Listeners ==========
search.addEventListener('input', render);
sort.addEventListener('change', (e) => {
  sortMode = e.target.value;
  render();
});

// Initialize
render();

// Add smooth scroll behavior
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ========== AI Chatbot ==========
class AIChatbot {
  constructor() {
    this.isOpen = false;
    this.isTyping = false;
    this.apiKey = API_CONFIG.GEMINI_API_KEY;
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
