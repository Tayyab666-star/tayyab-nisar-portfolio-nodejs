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
        <p style="margin-top:12px"><strong>Outcome:</strong> ${project.outcome}</p>
        <div style="margin-top:16px">${project.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}</div>
      </article>`).join('');
  } catch {
    const fallback = [{"category": "AI analytics", "description": "AI powered traffic analytics and route optimisation with interactive maps and an AI chat assistant.", "outcome": "Turns complex operational data into decisions a team can act on.", "tags": ["AI analytics", "Dashboards", "Chat assistant"], "title": "TrafficWise AI"}, {"category": "AI matching platform", "description": "CV and resume analysis platform matching candidates with job descriptions using embeddings and semantic search.", "outcome": "Shows retrieval, scoring and human review design for high volume screening.", "tags": ["Embeddings", "Semantic search", "Recruitment"], "title": "Rama HackNation"}, {"category": "Education analytics", "description": "Smart dashboard for education admissions analytics and operational visibility.", "outcome": "One view of pipeline status instead of scattered reports.", "tags": ["Dashboard", "Analytics", "Operations"], "title": "Admissions Dashboard"}, {"category": "Health AI prototype", "description": "Streamlit application estimating blood pressure with computer vision and personalised health recommendations.", "outcome": "Prototype showing intake, questionnaire and recommendation flow design.", "tags": ["Computer vision", "Streamlit", "Health AI"], "title": "Blood Pressure Detection System"}, {"category": "Personal brand", "description": "Responsive portfolio rebuilt around AI automation consultancy, SaaS building and EU and US client goals.", "outcome": "SEO, AEO and GEO structured site with audit lead capture.", "tags": ["Node.js", "SEO", "Lead capture"], "title": "Portfolio Website"}];
    grid.innerHTML = fallback.map(project => `<article class="card"><span class="num">${project.category}</span><h3>${project.title}</h3><p>${project.description}</p><p style="margin-top:12px"><strong>Outcome:</strong> ${project.outcome}</p><div style="margin-top:16px">${project.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}</div></article>`).join('');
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
