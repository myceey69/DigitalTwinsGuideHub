/* Baldwin Hills Corridor — interactive script
   - Sidebar toggle
   - Search filter for TOC + simple section matching
   - Scrollspy for active nav link
   - Map: corridor bounding box + sample markers
   - Chart: corridor indicators
   - Tools: checklist score + slider-based bundle builder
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

  // --- Sidebar show/hide ---
  hideSidebarBtn?.addEventListener("click", () => {
    app.classList.add("sidebar-hidden");
  });

  showSidebarBtn?.addEventListener("click", () => {
    app.classList.remove("sidebar-hidden");
  });

  // --- Print ---
  printBtn?.addEventListener("click", () => window.print());

  // --- Click any h2 to copy deep link ---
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
        // fallback
        window.location.hash = section.id;
      });
    });
  });

  // --- Search filter ---
  function normalize(s) {
    return (s || "").toLowerCase().trim();
  }

  function filterTOC(q) {
    const query = normalize(q);
    tocLinks.forEach(a => {
      const targetId = a.getAttribute("href")?.slice(1);
      const section = targetId ? document.getElementById(targetId) : null;

      const linkText = normalize(a.textContent);
      const sectionText = normalize(section?.innerText || "");

      const hit =
        !query ||
        linkText.includes(query) ||
        (sectionText && sectionText.includes(query));

      a.style.display = hit ? "" : "none";
    });
  }

  searchInput?.addEventListener("input", (e) => {
    filterTOC(e.target.value);
  });

  // --- Scrollspy for active link ---
  const sectionIds = tocLinks
    .map(a => a.getAttribute("href")?.slice(1))
    .filter(Boolean);

  const sections = sectionIds
    .map(id => document.getElementById(id))
    .filter(Boolean);

  const observer = new IntersectionObserver((entries) => {
    // Find entry closest to top that is intersecting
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

  // --- Corridor chart (illustrative values from report narrative) ---
  function initChart() {
    const el = document.getElementById("corridorChart");
    if (!el || typeof Chart === "undefined") return;

    // Values are representative “headline” indicators from the report narrative.
    // You can replace with tract-level specifics later.
    const data = {
      labels: ["Tree canopy (%)", "Impervious (%)", "PM2.5 (µg/m³)", "Asthma (%)", "Floodplain (max %)"],
      datasets: [{
        label: "Corridor headline indicators",
        data: [2, 70, 11.6, 8, 45]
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
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.parsed.y}`
            }
          }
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

  // --- Map ---
  function initMap() {
    const mapEl = document.getElementById("map");
    if (!mapEl || typeof L === "undefined") return;

    // Approximate center for corridor north of I-105 between I-405 and I-110.
    const map = L.map("map", { scrollWheelZoom: true }).setView([33.97, -118.33], 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    // Approximate bounding box (placeholder). Replace with actual GeoJSON boundary when available.
    const west = -118.41;  // near I-405
    const east = -118.27;  // toward I-110
    const south = 33.92;   // near I-105 band
    const north = 34.05;   // north edge of corridor context

    const bounds = L.latLngBounds([south, west], [north, east]);
    L.rectangle(bounds, {
      weight: 2,
      opacity: 0.9,
      fillOpacity: 0.08
    }).addTo(map).bindPopup("<b>Baldwin Hills 6-Mile Corridor</b><br/>Approx. extent (placeholder)");

    map.fitBounds(bounds, { padding: [18, 18] });

    // Sample markers (placeholders; swap with real data layers)
    const markers = [
      { lat: 34.055, lng: -118.243, title: "Example stormwater asset (case study)", type: "Stormwater" },
      { lat: 33.99, lng: -118.37, title: "Transit node (example)", type: "Mobility" },
      { lat: 33.98, lng: -118.31, title: "Potential cooling center (example)", type: "Health" }
    ];

    markers.forEach(m => {
      L.marker([m.lat, m.lng]).addTo(map)
        .bindPopup(`<b>${m.type}</b><br/>${m.title}`);
    });
  }

  // --- Recommendation checklist score ---
  const recChecklist = document.getElementById("recChecklist");
  const recScore = document.getElementById("recScore");

  function updateRecScore() {
    if (!recChecklist || !recScore) return;
    const checks = Array.from(recChecklist.querySelectorAll("input[type='checkbox']"));
    const selected = checks.filter(c => c.checked).length;

    if (selected === 0) {
      recScore.textContent = "Select actions to build a quick intervention bundle.";
      return;
    }

    const tier =
      selected <= 2 ? "Starter bundle" :
      selected <= 5 ? "Multi-benefit bundle" :
      "Full corridor package";

    recScore.textContent = `${tier}: ${selected} action(s) selected.`;
  }

  recChecklist?.addEventListener("change", updateRecScore);

  // --- Priority tool bundle builder ---
  const heatInput = document.getElementById("heatInput");
  const floodInput = document.getElementById("floodInput");
  const mobilityInput = document.getElementById("mobilityInput");
  const buildBundleBtn = document.getElementById("buildBundleBtn");
  const resetBundleBtn = document.getElementById("resetBundleBtn");
  const bundleResult = document.getElementById("bundleResult");

  function clamp0to10(n) {
    const x = Number(n);
    if (Number.isNaN(x)) return 0;
    return Math.max(0, Math.min(10, x));
  }

  function buildBundle() {
    if (!bundleResult) return;

    const heat = clamp0to10(heatInput?.value);
    const flood = clamp0to10(floodInput?.value);
    const mobility = clamp0to10(mobilityInput?.value);

    const items = [];

    if (heat >= 6) {
      items.push("Urban forestry (shade-first corridors), cool surfaces, shade at stops/schools");
      items.push("Cooling center expansion + outreach");
    } else if (heat >= 3) {
      items.push("Targeted canopy infill + shade structures at priority routes");
    }

    if (flood >= 6) {
      items.push("Green stormwater: bioswales/rain gardens + permeable pavement near high-risk segments");
      items.push("Legacy stormwater capacity/condition upgrades");
    } else if (flood >= 3) {
      items.push("Distributed GSI pilots (curb extensions, planter swales) + maintenance plan");
    }

    if (mobility >= 6) {
      items.push("Protected bike lanes + safe crossings; connect to trails and transit");
      items.push("Complete Streets / Vision Zero upgrades on key arterials");
    } else if (mobility >= 3) {
      items.push("Wayfinding + sidewalk repairs + shaded walking routes to transit");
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
    if (heatInput) heatInput.value = 8;
    if (floodInput) floodInput.value = 7;
    if (mobilityInput) mobilityInput.value = 6;

    if (bundleResult) bundleResult.textContent = "Your bundle will appear here.";

    // Clear checklist
    if (recChecklist) {
      recChecklist.querySelectorAll("input[type='checkbox']").forEach(c => c.checked = false);
      updateRecScore();
    }
  });

  // Initialize
  initChart();
  initMap();
  updateRecScore();
})();
