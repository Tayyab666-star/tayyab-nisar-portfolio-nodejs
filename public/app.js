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
    grid.innerHTML = '<article class="card"><h3>Projects</h3><p>Project details are available on LinkedIn.</p></article>';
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
