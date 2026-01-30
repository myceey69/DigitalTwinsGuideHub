// ===== Sidebar TOC search + scrollspy =====
const search = document.querySelector('#search');
const tocLinks = [...document.querySelectorAll('#toc a')];
const sections = tocLinks
  .map(a => document.querySelector(a.getAttribute('href')))
  .filter(Boolean);

function filterTOC(q){
  const t = q.trim().toLowerCase();
  tocLinks.forEach(a=>{
    const match = a.textContent.toLowerCase().includes(t);
    a.style.display = match ? 'block' : 'none';
  });
}
search?.addEventListener('input', e => filterTOC(e.target.value));

// Active link on scroll
const obs = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    const id = '#' + e.target.id;
    const link = tocLinks.find(a => a.getAttribute('href') === id);
    if(e.isIntersecting){
      tocLinks.forEach(x=>x.classList.remove('active'));
      link?.classList.add('active');
    }
  });
}, { rootMargin: "-30% 0px -60% 0px", threshold: 0.01 });

sections.forEach(s => obs.observe(s));

// Smooth scroll for in-page nav
tocLinks.forEach(a=>{
  a.addEventListener('click', (ev)=>{
    const href = a.getAttribute('href');
    if(href?.startsWith('#')){
      const el = document.querySelector(href);
      if(el){
        ev.preventDefault();
        el.scrollIntoView({behavior: 'smooth', block: 'start'});
        history.replaceState(null, '', href);
      }
    }
  });
});

// ===== Reading Progress Bar =====
function updateReadingProgress() {
  const main = document.querySelector('main');
  const winScroll = main.scrollTop || document.documentElement.scrollTop;
  const height = main.scrollHeight - main.clientHeight || 
                 document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const scrolled = (winScroll / height) * 100;
  const progressBar = document.getElementById('readingProgress');
  if (progressBar) {
    progressBar.style.width = scrolled + '%';
  }
}

window.addEventListener('scroll', updateReadingProgress, { passive: true });
document.querySelector('main')?.addEventListener('scroll', updateReadingProgress, { passive: true });

// ===== Animated Counters =====
function animateCounter(element) {
  const target = parseFloat(element.getAttribute('data-target'));
  const duration = 2000;
  const start = 0;
  const increment = target / (duration / 16);
  let current = start;

  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    element.textContent = target % 1 === 0 ? Math.floor(current) : current.toFixed(2);
  }, 16);
}

// Observe counters and animate when in view
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
      animateCounter(entry.target);
      entry.target.classList.add('counted');
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.counter').forEach(counter => {
  counterObserver.observe(counter);
});

// ===== Challenge Card Expand/Collapse =====
window.toggleChallenge = function(button) {
  const card = button.closest('.challenge-card');
  const detail = card.querySelector('.challenge-detail');
  
  if (detail.classList.contains('expanded')) {
    detail.classList.remove('expanded');
    button.textContent = 'Learn More →';
  } else {
    // Close all other details first
    document.querySelectorAll('.challenge-detail.expanded').forEach(d => {
      d.classList.remove('expanded');
      d.parentElement.querySelector('.expand-btn').textContent = 'Learn More →';
    });
    
    detail.classList.add('expanded');
    button.textContent = 'Show Less ↑';
  }
};

// ===== Calculator Tabs =====
const calcTabs = document.querySelectorAll('.calc-tab');
const calcContents = document.querySelectorAll('.calculator-content');

calcTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const calcType = tab.getAttribute('data-calc');
    
    // Remove active from all tabs and contents
    calcTabs.forEach(t => t.classList.remove('active'));
    calcContents.forEach(c => c.classList.remove('active'));
    
    // Add active to clicked tab and corresponding content
    tab.classList.add('active');
    document.querySelector(`.calculator-content[data-calc="${calcType}"]`)?.classList.add('active');
  });
});

// ===== Charts =====
function initCharts(){
  // Program blend: 30/40/20/10
  const blendEl = document.getElementById('blendChart');
  if(blendEl){
    new Chart(blendEl, {
      type: 'doughnut',
      data: {
        labels: ['Ecological restoration', 'Permeable infrastructure', 'Social spaces', 'Environmental intelligence'],
        datasets: [{
          data: [30, 40, 20, 10],
          backgroundColor: [
            'rgba(16, 185, 129, 0.8)',
            'rgba(59, 130, 246, 0.8)',
            'rgba(236, 72, 153, 0.8)',
            'rgba(139, 92, 246, 0.8)'
          ],
          borderColor: [
            'rgba(16, 185, 129, 1)',
            'rgba(59, 130, 246, 1)',
            'rgba(236, 72, 153, 1)',
            'rgba(139, 92, 246, 1)'
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        plugins: { 
          legend: { 
            position: 'bottom', 
            labels: { 
              boxWidth: 14,
              color: '#f5f5f7',
              padding: 12,
              font: { size: 11 }
            } 
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return context.label + ': ' + context.parsed + '%';
              }
            }
          }
        }
      }
    });
  }

  // Targets: baseline vs target
  const targetsEl = document.getElementById('targetsChart');
  if(targetsEl){
    new Chart(targetsEl, {
      type: 'bar',
      data: {
        labels: ['Canopy (%)', 'Runoff capture (%)', 'PM2.5 reduction (%)', 'Biodiversity uplift (%)'],
        datasets: [
          { 
            label: 'Baseline', 
            data: [0.75, 0, 0, 0],
            backgroundColor: 'rgba(96, 165, 250, 0.5)',
            borderColor: 'rgba(96, 165, 250, 1)',
            borderWidth: 2
          },
          { 
            label: 'Target (Year 3)', 
            data: [8, 18, 12, 25],
            backgroundColor: 'rgba(16, 185, 129, 0.6)',
            borderColor: 'rgba(16, 185, 129, 1)',
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        scales: { 
          y: { 
            beginAtZero: true,
            ticks: { color: '#c7c7d1' },
            grid: { color: 'rgba(96, 165, 250, 0.1)' }
          },
          x: {
            ticks: { color: '#c7c7d1' },
            grid: { color: 'rgba(96, 165, 250, 0.1)' }
          }
        },
        plugins: { 
          legend: { 
            position: 'bottom',
            labels: { 
              color: '#f5f5f7',
              padding: 12,
              font: { size: 11 }
            }
          }
        }
      }
    });
  }
}

// Delay chart initialization slightly to ensure DOM is ready
setTimeout(initCharts, 100);

// ===== Calculators =====
const runoffBtn = document.getElementById('runoffBtn');
const runoffResult = document.getElementById('runoffResult');

function calcRunoff(){
  const areaAc = +document.getElementById('areaAc').value || 0;
  const rainIn = +document.getElementById('rainIn').value || 0;
  const eff = +document.getElementById('captureEff').value || 0;

  // 1 acre-inch = 27,154 gallons
  const gallons = areaAc * rainIn * 27154 * eff;
  const acreFeet = gallons / 325851; // 1 acre-foot = 325,851 gal

  runoffResult.textContent =
    `✓ Estimated annual capture ≈ ${Math.round(gallons).toLocaleString()} gallons `
    + `(~${acreFeet.toFixed(2)} acre‑feet) assuming ${Math.round(eff*100)}% effective capture.`;
  
  // Add animation
  runoffResult.style.animation = 'none';
  setTimeout(() => runoffResult.style.animation = 'fadeIn 0.4s ease', 10);
}
runoffBtn?.addEventListener('click', calcRunoff);

const pmBtn = document.getElementById('pmBtn');
const pmResult = document.getElementById('pmResult');

function calcPM(){
  const base = +document.getElementById('pmBase').value || 0;
  const pct = (+document.getElementById('pmPct').value || 0) / 100;
  const target = base * (1 - pct);
  pmResult.textContent =
    `✓ Target PM2.5 ≈ ${target.toFixed(2)} μg/m³ (from ${base.toFixed(2)} with ${Math.round(pct*100)}% reduction).`;
  
  // Add animation
  pmResult.style.animation = 'none';
  setTimeout(() => pmResult.style.animation = 'fadeIn 0.4s ease', 10);
}
pmBtn?.addEventListener('click', calcPM);

// ===== Map (Leaflet) =====
let map;
let siteMarker;
let parkMarker;

function initMap(){
  const mapEl = document.getElementById('map');
  if(!mapEl || typeof L === 'undefined') return;

  // Approx center: West Athens, LA
  const center = [33.927, -118.292];
  const site = [33.929, -118.289];
  const park = [34.012, -118.354]; // Kenneth Hahn State Recreation Area

  map = L.map('map', { scrollWheelZoom: false }).setView(center, 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map);

  // Custom icon for site
  const siteIcon = L.divIcon({
    className: 'custom-marker',
    html: '<div style="background: linear-gradient(135deg, #10b981, #34d399); width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 12px rgba(16,185,129,0.6);"></div>',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });

  siteMarker = L.marker(site, { icon: siteIcon }).addTo(map)
    .bindPopup('<strong style="color: #10b981;">Reclamation Site 2</strong><br/>Census Tract 6017, West Athens<br/><em>Fenced linear site</em>');

  parkMarker = L.marker(park).addTo(map)
    .bindPopup('<strong style="color: #3b82f6;">Kenneth Hahn Park</strong><br/>Regional ecological anchor<br/><em>Connectivity corridor target</em>');

  // Corridor polyline
  L.polyline([site, [33.975, -118.325], park], { 
    color: '#10b981', 
    opacity: 0.6,
    weight: 3,
    dashArray: '10, 10'
  }).addTo(map)
    .bindPopup('<strong>Conceptual Connectivity Corridor</strong><br/>Links site to Kenneth Hahn Park');

  // Improve mobile touch
  map.on('focus', () => map.scrollWheelZoom.enable());
  map.on('blur', () => map.scrollWheelZoom.disable());
}

// Map control functions
window.focusSite = function() {
  if (map && siteMarker) {
    map.setView(siteMarker.getLatLng(), 15, { animate: true, duration: 1 });
    siteMarker.openPopup();
  }
};

window.focusPark = function() {
  if (map && parkMarker) {
    map.setView(parkMarker.getLatLng(), 14, { animate: true, duration: 1 });
    parkMarker.openPopup();
  }
};

initMap();

// ===== Interactive Timeline =====
const timelineSlider = document.getElementById('timelineSlider');
const currentMonth = document.getElementById('currentMonth');
const timelineProgressFill = document.getElementById('timelineProgressFill');
const timelineEvents = document.getElementById('timelineEvents');

const milestones = {
  0: { title: 'Project Kickoff', desc: 'Initial planning and community engagement begins' },
  1: { title: 'Baseline BioBlitz', desc: 'Community participants map existing conditions and inequities' },
  3: { title: 'Soil Priming Complete', desc: 'Full site aeration and biochar/compost amendment finished' },
  6: { title: 'Phase 1 Complete', desc: 'XR pods deployed, pioneer meadows seeded, cohort training underway' },
  7: { title: 'Guild Planting Begins', desc: '500 black sage and buckwheat plants establishing' },
  10: { title: 'Permeable Nodes Built', desc: '10 social refuge spaces with bioswale integration complete' },
  12: { title: 'Phase 2 Complete', desc: 'Understory guilds thriving, XR marketplace launched' },
  15: { title: 'Overstory Installation', desc: '150 coast live oaks planted at strategic spacing' },
  18: { title: 'Sensor Network Expanded', desc: '50 IoT nodes with ML predictions operational' },
  24: { title: 'Phase 3 Complete', desc: 'Full mobility corridor built, intelligence scaling achieved' },
  30: { title: 'Stewardship Guild Formed', desc: '20 paid local roles transition to community ownership' },
  36: { title: 'Year 3 Outcomes', desc: 'Targets achieved: +7% canopy, 18% runoff reduction, biodiversity +25%' }
};

timelineSlider?.addEventListener('input', (e) => {
  const month = parseInt(e.target.value);
  currentMonth.textContent = month;
  
  const progress = (month / 36) * 100;
  timelineProgressFill.style.width = progress + '%';
  
  // Find closest milestone
  let closestMonth = 0;
  for (let m in milestones) {
    if (month >= parseInt(m)) {
      closestMonth = parseInt(m);
    }
  }
  
  const milestone = milestones[closestMonth];
  if (milestone) {
    timelineEvents.innerHTML = `
      <div class="timeline-event">
        <strong>${milestone.title}</strong>
        <p>${milestone.desc}</p>
      </div>
    `;
  }
});

// ===== AOS-like Scroll Animations =====
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -100px 0px'
};

const animateOnScroll = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

// Apply to elements with data-aos attribute
document.querySelectorAll('[data-aos]').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  animateOnScroll.observe(el);
});

// ===== Particle Animation for XR Section =====
function createParticles() {
  const container = document.querySelector('.xr-particles');
  if (!container) return;
  
  for (let i = 0; i < 20; i++) {
    const particle = document.createElement('div');
    particle.style.cssText = `
      position: absolute;
      width: 4px;
      height: 4px;
      background: #10b981;
      border-radius: 50%;
      opacity: 0;
      animation: float-particle ${3 + Math.random() * 3}s ease-in-out infinite;
      animation-delay: ${Math.random() * 2}s;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      box-shadow: 0 0 10px rgba(16, 185, 129, 0.8);
    `;
    container.appendChild(particle);
  }
  
  // Add CSS animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes float-particle {
      0%, 100% { opacity: 0; transform: translateY(0) scale(1); }
      50% { opacity: 0.8; transform: translateY(-20px) scale(1.5); }
    }
  `;
  document.head.appendChild(style);
}

createParticles();

// ===== Enhanced Hover Effects =====
document.querySelectorAll('.metric-tile, .challenge-card, .species-card').forEach(card => {
  card.addEventListener('mouseenter', function() {
    this.style.transform = 'translateY(-8px) scale(1.02)';
  });
  
  card.addEventListener('mouseleave', function() {
    this.style.transform = '';
  });
});

// ===== Smooth Reveal for Metrics =====
const metricBars = document.querySelectorAll('.metric-bar');
const metricObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const bar = entry.target;
      setTimeout(() => {
        bar.style.width = bar.style.getPropertyValue('--progress');
      }, 300);
      metricObserver.unobserve(bar);
    }
  });
}, { threshold: 0.5 });

metricBars.forEach(bar => {
  bar.style.width = '0%';
  metricObserver.observe(bar);
});

console.log('🌿 Reclamation Site 2 Dashboard loaded successfully!');
