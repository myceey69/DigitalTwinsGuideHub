/* Pando Populus — interactive script
   - Sidebar toggle
   - Search filter for TOC + simple section matching
   - Scrollspy for active nav link
   - Map: tract bounding box + sample markers
   - Chart: tract indicators
   - Tools: slider-based bundle builder
   - Animated counters and hover effects
*/

(function () {
  const app = document.getElementById("app");
  const hideSidebarBtn = document.getElementById("hideSidebarBtn");
  const showSidebarBtn = document.getElementById("showSidebarBtn");
  const printBtn = document.getElementById("printBtn");

  const toc = document.getElementById("toc");
  const tocLinks = Array.from(toc.querySelectorAll("a[href^='#']"));
  const searchInput = document.getElementById("searchInput");

  // --- Animated Counters ---
  function animateCounters() {
    const counters = document.querySelectorAll('.counter');
    
    counters.forEach(counter => {
      const target = parseFloat(counter.getAttribute('data-target'));
      const duration = 2000;
      const increment = target / (duration / 16);
      let current = 0;
      
      const updateCounter = () => {
        current += increment;
        if (current < target) {
          counter.textContent = current.toFixed(target % 1 !== 0 ? 1 : 0);
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target.toFixed(target % 1 !== 0 ? 1 : 0);
        }
      };
      
      // Start animation when element is in viewport
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            updateCounter();
            observer.unobserve(entry.target);
          }
        });
      });
      
      observer.observe(counter);
    });
  }

  // --- Animate metric bars on scroll ---
  function animateMetricBars() {
    const metricBars = document.querySelectorAll('.metric-bar');
    
    metricBars.forEach(bar => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const progress = bar.style.getPropertyValue('--progress');
            bar.style.width = progress;
            observer.unobserve(entry.target);
          }
        });
      });
      
      observer.observe(bar);
    });
  }

  // --- Initialize animations ---
  animateCounters();
  animateMetricBars();

  // Sidebar show/hide
  hideSidebarBtn?.addEventListener("click", () => app.classList.add("sidebar-hidden"));
  showSidebarBtn?.addEventListener("click", () => app.classList.remove("sidebar-hidden"));

  // Print
  printBtn?.addEventListener("click", () => window.print());

  // Click any h2 to copy link
  document.querySelectorAll("h2").forEach(h2 => {
    h2.style.cursor = "pointer";
    h2.title = "Click to copy link";
    h2.addEventListener("click", () => {
      const section = h2.closest("section");
      if (!section || !section.id) return;
      const url = new URL(window.location.href);
      url.hash = section.id;

      navigator.clipboard?.writeText(url.toString()).then(() => {
        const old = h2.textContent;
        h2.textContent = "Link copied ✓";
        setTimeout(() => (h2.textContent = old), 900);
      }).catch(() => {
        window.location.hash = section.id;
      });
    });
  });

  // Search filter
  const normalize = (s) => (s || "").toLowerCase().trim();

  function filterTOC(q) {
    const query = normalize(q);
    tocLinks.forEach(a => {
      const id = a.getAttribute("href")?.slice(1);
      const section = id ? document.getElementById(id) : null;

      const linkText = normalize(a.textContent);
      const sectionText = normalize(section?.innerText || "");

      const hit =
        !query ||
        linkText.includes(query) ||
        sectionText.includes(query);

      a.style.display = hit ? "" : "none";
    });
  }

  searchInput?.addEventListener("input", (e) => filterTOC(e.target.value));

  // Scrollspy
  const sectionIds = tocLinks
    .map(a => a.getAttribute("href")?.slice(1))
    .filter(Boolean);

  const sections = sectionIds
    .map(id => document.getElementById(id))
    .filter(Boolean);

  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter(e => e.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visible) return;

    const id = visible.target.id;
    tocLinks.forEach(a => {
      a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
    });
  }, { rootMargin: "-25% 0px -65% 0px", threshold: [0.1, 0.2, 0.4, 0.6] });

  sections.forEach(s => observer.observe(s));

  // Chart (headline values from Pando narrative)
  function initChart() {
    const el = document.getElementById("pandoChart");
    if (!el || typeof Chart === "undefined") return;

    // Flood midpoint used for chart display; text shows full 13.5–15.3% range.
    const data = {
      labels: ["Tree canopy (%)", "Impervious (%)", "LST (°F)", "PM2.5 (μg/m³)", "Flood (mid %)"],
      datasets: [{
        label: "Headline indicators",
        data: [14.8, 18.7, 110, 10.67, 14.4]
      }]
    };

    new Chart(el, {
      type: "bar",
      data,
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => `${ctx.parsed.y}` } }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { color: "#cfe3ff" },
            grid: { color: "rgba(96,165,250,0.12)" }
          },
          x: {
            ticks: { color: "#cfe3ff" },
            grid: { display: false }
          }
        }
      }
    });
  }

  // Map (placeholder: transit gateway + rough area)
  function initMap() {
    const mapEl = document.getElementById("map");
    if (!mapEl || typeof L === "undefined") return;

    // Placeholder center; replace with tract centroid or GeoJSON boundary when you have it.
    const map = L.map("map", { scrollWheelZoom: true }).setView([34.02, -118.50], 11);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    // Placeholder bounds — swap for tract boundary GeoJSON
    const bounds = L.latLngBounds([33.85, -118.70], [34.15, -118.25]);
    L.rectangle(bounds, { weight: 2, opacity: 0.9, fillOpacity: 0.06 })
      .addTo(map)
      .bindPopup("<b>Pando Populus</b><br/>Approximate extent (placeholder)");

    // Gateway marker (Ventura/Libbit stop)
    const gateway = { lat: 34.02, lng: -118.48, title: "Ventura / Libbit (Stop ID 7028) — gateway concept" };
    L.marker([gateway.lat, gateway.lng]).addTo(map).bindPopup(`<b>Transit gateway</b><br/>${gateway.title}`);

    // Example co-benefit pilot markers (placeholders)
    const pilots = [
      { lat: 34.05, lng: -118.55, label: "Restore polygon pilot (canopy corridor)" },
      { lat: 33.98, lng: -118.52, label: "Bioswale / rain garden pilot (flood-smart)" }
    ];
    pilots.forEach(p => L.marker([p.lat, p.lng]).addTo(map).bindPopup(`<b>Pilot concept</b><br/>${p.label}`));

    map.fitBounds(bounds, { padding: [18, 18] });
  }

  // Priority tool
  const heatInput = document.getElementById("heatInput");
  const floodInput = document.getElementById("floodInput");
  const accessInput = document.getElementById("accessInput");
  const buildBundleBtn = document.getElementById("buildBundleBtn");
  const resetBundleBtn = document.getElementById("resetBundleBtn");
  const bundleResult = document.getElementById("bundleResult");

  function clamp0to10(n) {
    const x = Number(n);
    if (Number.isNaN(x)) return 0;
    return Math.max(0, Math.min(10, x));
  }

  function buildBundle() {
    const heat = clamp0to10(heatInput?.value);
    const flood = clamp0to10(floodInput?.value);
    const access = clamp0to10(accessInput?.value);

    const items = [];

    if (heat >= 6) {
      items.push("Native canopy corridors (shade-first) + cool-roof / cool-surface pilots at gateways");
      items.push("Shade + benches + low-slope paths prioritized for older adults");
    } else if (heat >= 3) {
      items.push("Targeted shade structures + quick canopy infill along key walks");
    }

    if (flood >= 6) {
      items.push("Bioswales/rain gardens + permeable paving aligned to low-lying corridors");
      items.push("Gateway plazas designed as detention-ready, flood-smart spaces");
    } else if (flood >= 3) {
      items.push("Distributed GSI pilots (curb cuts, planter swales) + maintenance plan");
    }

    if (access >= 6) {
      items.push("Transit gateway upgrades (shelters, green/cool roofs, real-time info) + wayfinding/alerts");
      items.push("Assisted mobility program for extreme-heat/smoke/flood days");
    } else if (access >= 3) {
      items.push("Wayfinding + route comfort upgrades (shade %, lighting, resting points)");
    }

    if (items.length === 0) items.push("Set at least one priority above 0 to generate a bundle.");

    bundleResult.innerHTML = `
      <div style="text-align:left; line-height:1.6;">
        <div style="font-weight:900; margin-bottom:8px;">Suggested bundle</div>
        <ul style="margin:0; padding-left:18px;">
          ${items.map(i => `<li>${i}</li>`).join("")}
        </ul>
      </div>
    `;
  }

  buildBundleBtn?.addEventListener("click", buildBundle);

  resetBundleBtn?.addEventListener("click", () => {
    if (heatInput) heatInput.value = 9;
    if (floodInput) floodInput.value = 6;
    if (accessInput) accessInput.value = 8;
    bundleResult.textContent = "Your bundle will appear here.";
  });

  // Init
  initChart();
  initMap();
})();
