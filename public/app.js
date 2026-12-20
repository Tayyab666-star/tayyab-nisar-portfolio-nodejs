const menuBtn = document.querySelector('#menuBtn');
const navLinks = document.querySelector('#navLinks');
menuBtn?.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
});
navLinks?.addEventListener('click', () => navLinks.classList.remove('open'));

async function loadProjects() {
  const grid = document.querySelector('#projectGrid');
  if (!grid) return;
  try {
    const response = await fetch('/api/projects');
    if (!response.ok) throw new Error('Projects unavailable');
    const projects = await response.json();
    grid.innerHTML = projects.map(project => `
      <article class="card">
        <span class="num">${project.category}</span>
        <h3>${project.title}</h3>
        <p>${project.description}</p>
        <p style="margin-top:12px"><strong>Outcome:</strong> ${project.outcome}</p>${project.url ? `<p style="margin-top:14px"><a href="${project.url}" target="_blank" rel="noopener" style="color:var(--blue2);font-weight:700">View project</a></p>` : ""}
        <div style="margin-top:16px">${project.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}</div>
      </article>`).join('');
  } catch {
    const fallback = [{"category": "Voice AI \u00b7 GitHub", "description": "Voice AI product builds for call handling and lead conversations.", "outcome": "Recent GitHub work, updated Dec 2026.", "tags": ["Voice AI", "Agents"], "title": "Kallmind AI", "url": "https://github.com/Tayyab666-star/KallmindAI"}, {"category": "Health AI \u00b7 LinkedIn", "description": "Women's health AI benchmark submission.", "outcome": "Shared on LinkedIn and GitHub.", "tags": ["Health AI", "Research"], "title": "HormoneBench", "url": "https://github.com/Tayyab666-star/HormoneBench-AI-"}, {"category": "NASA Space Apps \u00b7 LinkedIn", "description": "SAR flood intelligence and change zone product work.", "outcome": "Featured on LinkedIn.", "tags": ["Geo AI", "Product"], "title": "FloodLens", "url": "https://www.linkedin.com/in/tayyabnisar"}, {"category": "AI analytics", "description": "Traffic analytics, route optimisation and AI chat.", "outcome": "Operational data into decisions.", "tags": ["Analytics", "Dashboard"], "title": "TrafficWise AI", "url": "https://github.com/Tayyab666-star"}, {"category": "AI matching", "description": "CV analysis and candidate matching with semantic search.", "outcome": "Screening with human review.", "tags": ["Embeddings", "Recruitment"], "title": "Rama HackNation", "url": "https://github.com/Tayyab666-star"}, {"category": "Node.js \u00b7 Netlify", "description": "Simpler multi page portfolio with audit lead capture.", "outcome": "Live and SEO, AEO, GEO ready.", "tags": ["Node.js", "SEO"], "title": "This portfolio", "url": "https://github.com/Tayyab666-star/tayyab-nisar-portfolio-nodejs"}];
    grid.innerHTML = fallback.map(project => `<article class="card"><span class="num">${project.category}</span><h3>${project.title}</h3><p>${project.description}</p><p style="margin-top:12px"><strong>Outcome:</strong> ${project.outcome}</p>${project.url ? `<p style="margin-top:14px"><a href="${project.url}" target="_blank" rel="noopener" style="color:var(--blue2);font-weight:700">View project</a></p>` : ""}<div style="margin-top:16px">${project.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}</div></article>`).join('');
  }
}
loadProjects();

const form = document.querySelector('#auditForm');
const status = document.querySelector('#formStatus');
form?.addEventListener('submit', async event => {
  event.preventDefault();
  status.textContent = 'Sending your audit request...';
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch('/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Request failed');
    form.reset();
    status.textContent = 'Received. I will reply with the first process I would fix and why.';
  } catch (error) {
    status.textContent = `${error.message}. You can also message AUDIT on LinkedIn.`;
  }
});
