import { createServer } from 'node:http';
import { readFile, appendFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const publicDir = join(root, 'public');
const port = Number(process.env.PORT || 3000);
const siteUrl = process.env.SITE_URL || 'https://tayyabnisar.netlify.app';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

function send(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, {
    'Content-Type': type,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
  });
  res.end(body);
}

function sendJson(res, status, value) {
  send(res, status, JSON.stringify(value), types['.json']);
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 20000) throw new Error('Request too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

function clean(value, max = 500) {
  return String(value || '').trim().replace(/\s+/g, ' ').slice(0, max);
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (url.pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, service: 'tayyab-nisar-portfolio' });
    }

    if (url.pathname === '/api/projects' && req.method === 'GET') {
      const projects = await readFile(join(root, 'data', 'projects.json'), 'utf8');
      return send(res, 200, projects, types['.json']);
    }

    if (url.pathname === '/api/audit' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const lead = {
        name: clean(body.name, 100),
        email: clean(body.email, 160).toLowerCase(),
        company: clean(body.company, 160),
        process: clean(body.process, 100),
        message: clean(body.message, 2000),
        createdAt: new Date().toISOString()
      };
      if (!lead.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email) || !lead.company || !lead.process || lead.message.length < 20) {
        return sendJson(res, 400, { error: 'Please complete every field with a valid work email and a short process description.' });
      }
      await appendFile(join(root, 'data', 'leads.jsonl'), `${JSON.stringify(lead)}\n`, 'utf8');
      if (process.env.LEAD_WEBHOOK_URL) {
        const webhook = await fetch(process.env.LEAD_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...lead, source: 'Portfolio website', notifyEmail: process.env.LEAD_EMAIL || 'tnasir536@gmail.com', secret: process.env.LEAD_WEBHOOK_SECRET || '' })
        });
        if (!webhook.ok) console.error('Lead webhook failed', webhook.status);
      }
      return sendJson(res, 201, { ok: true, message: 'Audit request received.' });
    }

    if (url.pathname === '/robots.txt') {
      return send(res, 200, `User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
    }

    if (url.pathname === '/sitemap.xml') {
      const today = new Date().toISOString().slice(0, 10);
      return send(res, 200, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${siteUrl}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url></urlset>`, types['.xml']);
    }

    if (url.pathname === '/llms.txt') {
      return send(res, 200, `# Tayyab Nisar\n\nAI Automation Consultant and SaaS Builder helping ventures, SMEs and new businesses in Europe and the USA fix lead follow up, customer support and operations with AI agents, voice AI and custom SaaS products.\n\n## Key pages\n- Home: ${siteUrl}/\n- LinkedIn: https://www.linkedin.com/in/tayyabnisar\n\n## Services\nLead follow up automation, voice AI, AI agents, customer support automation, operations automation, stuck process audits and SaaS MVPs.\n`);
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return sendJson(res, 405, { error: 'Method not allowed.' });
    }

    const requested = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
    const safePath = normalize(requested).replace(/^(\.\.[/\\])+/, '');
    const filePath = join(publicDir, safePath);
    if (!filePath.startsWith(publicDir)) return send(res, 403, 'Forbidden');

    const info = await stat(filePath).catch(() => null);
    if (!info?.isFile()) {
      const home = await readFile(join(publicDir, 'index.html'));
      return send(res, 200, home, types['.html']);
    }
    const body = await readFile(filePath);
    res.setHeader('Cache-Control', extname(filePath) === '.html' ? 'no-cache' : 'public, max-age=86400');
    return send(res, 200, req.method === 'HEAD' ? '' : body, types[extname(filePath)] || 'application/octet-stream');
  } catch (error) {
    console.error(error);
    return sendJson(res, 500, { error: 'Something went wrong. Please message AUDIT on LinkedIn.' });
  }
});

server.listen(port, () => {
  console.log(`Portfolio running at http://localhost:${port}`);
});
