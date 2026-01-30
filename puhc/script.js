// --------- Search / TOC highlighting ----------
const search = document.querySelector('#search');
const tocLinks = [...document.querySelectorAll('#toc a')];
const sections = tocLinks.map(a => document.querySelector(a.getAttribute('href')));

function filterTOC(q){
  const t = q.trim().toLowerCase();
  tocLinks.forEach(a=>{
    const match = a.textContent.toLowerCase().includes(t);
    a.style.display = match ? 'block' : 'none';
  });
}
search.addEventListener('input', e=>filterTOC(e.target.value));

// Active link on scroll
const obs = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    const id = '#' + e.target.id;
    const link = tocLinks.find(a => a.getAttribute('href')===id);
    if(e.isIntersecting){
      tocLinks.forEach(x=>x.classList.remove('active'));
      link?.classList.add('active');
    }
  });
}, { rootMargin: "-30% 0px -60% 0px", threshold: 0.01 });

sections.forEach(s=>s && obs.observe(s));

// ---------- Tool: Permeable retrofit quick sizer ----------
function clamp(n, min, max){
  const x = Number(n);
  if (Number.isNaN(x)) return min;
  return Math.max(min, Math.min(max, x));
}

function calcRetrofit(){
  const len = clamp(document.getElementById('alleyLen').value, 0, 1e9);
  const wid = clamp(document.getElementById('alleyWid').value, 0, 1e9);
  const pct = clamp(document.getElementById('retroPct').value, 0, 100) / 100;
  const stormIn = clamp(document.getElementById('stormIn').value, 0, 1000);

  const totalAreaSqft = len * wid;
  const retrofitAreaSqft = totalAreaSqft * pct;

  // Rough runoff volume (gallons) captured if retrofit surface infiltrates/retains the design storm.
  // 1 inch over 1 sqft = 0.623 gallons
  const capturedGal = retrofitAreaSqft * stormIn * 0.623;

  const res = document.getElementById('retroResult');
  res.textContent =
    `Retrofit area ≈ ${Math.round(retrofitAreaSqft).toLocaleString()} sq ft ` +
    `(${Math.round(pct*100)}% of ${Math.round(totalAreaSqft).toLocaleString()} sq ft). ` +
    `Design-storm capture (very rough) ≈ ${Math.round(capturedGal).toLocaleString()} gallons.`;
}
document.getElementById('calcRetroBtn').addEventListener('click', calcRetrofit);

// ---------- Tool: Shade canopy planner ----------
function calcShade(){
  const nodes = clamp(document.getElementById('shadeNodes').value, 0, 1e6);
  const size = clamp(document.getElementById('nodeSize').value, 0, 1e6); // assumes square footprint
  const hot = clamp(document.getElementById('hotNodes').value, 0, 1e6);
  const cool = clamp(document.getElementById('coolBand').value, 0, 50);

  const perNodeArea = size * size;
  const totalArea = nodes * perNodeArea;

  const coverage = hot > 0 ? Math.min(100, (nodes / hot) * 100) : 0;

  const res = document.getElementById('shadeResult');
  res.textContent =
    `Estimated shaded area ≈ ${Math.round(totalArea).toLocaleString()} sq ft ` +
    `(${nodes} nodes × ${size}×${size} ft). ` +
    `Intersection coverage ≈ ${coverage.toFixed(0)}%. ` +
    `Cooling band used: ~${cool}°F.`;
}
document.getElementById('calcShadeBtn').addEventListener('click', calcShade);

// ---------- Tool: Bundle builder ----------
function buildBundle(){
  const wHeat = clamp(document.getElementById('wHeat').value, 0, 10);
  const wAir = clamp(document.getElementById('wAir').value, 0, 10);
  const wFlood = clamp(document.getElementById('wFlood').value, 0, 10);
  const wAccess = clamp(document.getElementById('wAccess').value, 0, 10);

  const items = [];

  // Heat
  if (wHeat >= 7) {
    items.push("Near-term: deploy modular shade nodes at hottest intersections; add cool-surface pilots.");
    items.push("Mid-term: expand shade corridors + night-cooling improvements (reduce heat trapping).");
  } else if (wHeat >= 4) {
    items.push("Targeted shade + cool surface upgrades at top heat hotspots.");
  }

  // Air
  if (wAir >= 7) {
    items.push("Create vegetated filtration corridors and wall/edge planting to reduce pollutant trapping.");
    items.push("Add ‘clean-air waiting’ pockets: shaded, low-exposure rest nodes.");
  } else if (wAir >= 4) {
    items.push("Pilot filtration planting + dust management on the most trafficked alley routes.");
  }

  // Flood
  if (wFlood >= 7) {
    items.push("Prioritize flood-vulnerable segments (esp. 2098.10): permeable pavers + bioswale network + detention-ready nodes.");
  } else if (wFlood >= 4) {
    items.push("Distributed permeable retrofits + bioswale pilots in ponding-prone alleys.");
  }

  // Access
  if (wAccess >= 7) {
    items.push("Accessibility-first: continuous shade, benches, safer alley mouths, and tactile/haptic wayfinding.");
  } else if (wAccess >= 4) {
    items.push("Route comfort upgrades: shade continuity + resting points along key walking corridors.");
  }

  if (items.length === 0) items.push("Increase at least one priority above 0 to generate a bundle.");

  const res = document.getElementById('bundleResult');
  res.innerHTML = `<div style="text-align:left; line-height:1.55;">
    <div style="font-weight:900; margin-bottom:8px;">Suggested phased bundle</div>
    <ul style="margin:0; padding-left:18px;">${items.map(i=>`<li>${i}</li>`).join('')}</ul>
  </div>`;
}
document.getElementById('buildBundleBtn').addEventListener('click', buildBundle);

// ---------- Map ----------
function initMap(){
  const mapEl = document.getElementById('map');
  if (!mapEl || typeof L === 'undefined') return;

  // Florence–Firestone area (approx). Replace with tract centroids/boundaries when available.
  const map = L.map('map', { scrollWheelZoom: true }).setView([33.975, -118.245], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  // Approx tract markers (placeholders)
  const tract209810 = [33.985, -118.245];
  const tract209520 = [33.965, -118.235];

  L.marker(tract209810).addTo(map).bindPopup('<b>Census Tract 2098.10</b><br/>Higher intersection density + flood exposure emphasis.');
  L.marker(tract209520).addTo(map).bindPopup('<b>Census Tract 2095.20</b><br/>Open-space deficits + youth-centered activation emphasis.');

  // Example “priority nodes” (placeholders)
  const priorityNodes = [
    { lat: 33.980, lng: -118.255, label: "Priority node: shade + cool surface pilot" },
    { lat: 33.972, lng: -118.250, label: "Priority node: permeable retrofit + bioswale pilot" },
    { lat: 33.968, lng: -118.230, label: "Priority node: access + wayfinding upgrade" }
  ];
  priorityNodes.forEach(p => {
    L.circleMarker([p.lat, p.lng], {
      radius: 7,
      weight: 2,
      fillOpacity: 0.25
    }).addTo(map).bindPopup(`<b>Example intervention node</b><br/>${p.label}`);
  });
}
initMap();
