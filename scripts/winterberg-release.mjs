// Operator CLI only. Never imported by the application or its startup command.
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const service = 'srv-dc7k2cp7lnhs73c0o7ng';
const api = 'https://api.render.com/v1/services/' + service;
const preview = 'https://rf-sauerland-form-test-cjwe.onrender.com';
const apex = 'https://designapartments-winterberg.de';
const revision = '3259122ff349d46db0f34fc1759cf858c8b5881e';
const locked = { STAGING_MODE: 'true', SITE_INDEXABLE: 'false', SITE_URL: preview };
// Remove the access barrier last. Never replace unrelated service variables.
const live = { SITE_URL: apex, SITE_INDEXABLE: 'true', STAGING_MODE: 'false' };
const excluded = new Set(['3587886', '3587887', '81001', '81002']);

function ensure(ok, message) {
  if (!ok) throw new Error(message);
}

export async function release(args, key, request = fetch, wait = delay) {
  const [mode = '--check', ...approved] = args;
  const publish = mode === '--publish-approved';
  const protect = mode === '--protect';
  ensure(publish || protect || mode === '--check', 'Unknown mode.');
  ensure(key && !/\s/.test(key), 'Provide RENDER_API_KEY through the local secret store.');
  ensure(!protect || !approved.length, 'Protection takes no listing IDs.');
  ensure(protect || approved.length, 'Supply all operator-approved Smoobu apartment IDs.');
  ensure(new Set(approved).size === approved.length && approved.every(validId), 'Invalid or test ID.');
  ensure(process.env.NODE_TLS_REJECT_UNAUTHORIZED !== '0', 'Enable TLS verification.');

  async function send(url, init, label) {
    try {
      return await request(url, { ...init, redirect: 'manual', signal: AbortSignal.timeout(20000) });
    } catch { throw new Error(label + ' failed. Check connectivity, DNS and TLS.'); }
  }
  async function render(path, method = 'GET', body) {
    const response = await send(api + path, {
      method, headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    }, 'Render ' + method);
    ensure(response.ok, 'Render ' + method + ' failed with HTTP ' + response.status);
    if (method === 'PUT') return;
    try { return await response.json(); } catch { throw new Error('Invalid Render response.'); }
  }
  async function variable(name) {
    const entry = await render('/env-vars/' + name);
    const { key: returned, value } = entry.envVar ?? entry;
    ensure(returned === name && typeof value === 'string', 'Missing service setting ' + name);
    return value;
  }
  async function checkTarget() {
    const s = await render('');
    ensure(s.id === service && s.serviceDetails?.url === preview && s.branch === 'review/quality-gate' &&
      s.autoDeploy === 'no' && s.serviceDetails?.disk?.mountPath === '/var/data/media',
    'Service, branch, automatic deploys or media mount changed. Review first.');
    const [row] = await render('/deploys?limit=1');
    const last = row?.deploy ?? row;
    ensure(last?.status === 'live' && last.commit?.id === revision, 'Review the latest Render deployment first.');
    return last.id;
  }
  async function checkLock(origin) {
    const result = await send(origin + '/', {}, 'Protected site');
    ensure(result.status === 401 && result.headers.get('www-authenticate')?.includes('Website-Vorschau'),
      'Expected the protected Winterberg site at ' + origin);
  }
  async function checkHosts() {
    await checkLock(preview);
    await checkLock(apex);
    const www = await send(apex.replace('://', '://www.') + '/', {}, 'www');
    ensure([301, 302, 307, 308].includes(www.status) && [apex, apex + '/'].includes(www.headers.get('location')),
      'Verify www redirect and certificate.');
    const health = await send(apex + '/api/health', {}, 'Health');
    ensure(health.ok && (await health.json()).status === 'ok', 'Health check failed.');
  }
  async function checkContent() {
    const user = await variable('STAGING_ACCESS_USER');
    const password = await variable('STAGING_ACCESS_PASSWORD');
    ensure(user && !user.includes(':') && password.length >= 16, 'Check preview access.');
    const basic = 'Basic ' + Buffer.from(user + ':' + password).toString('base64');
    async function read(path) {
      // Only this fixed Render host receives preview credentials. Never follow redirects.
      const page = await send(preview + path, { headers: { Authorization: basic } }, 'Preview');
      ensure(page.status === 200, 'Could not verify protected content.');
      return page;
    }
    for (const slug of ['impressum', 'datenschutz']) checkLegal(await (await read('/' + slug)).text(), slug);
    const data = await (await read('/api/cms/apartments?depth=0&limit=100&draft=false')).json();
    ensure(Array.isArray(data.docs) && data.docs.length && data.docs.length === data.totalDocs && !data.hasNextPage,
      'Review the complete published inventory.');
    const ids = new Set();
    for (const unit of data.docs) {
      const id = unit.smoobuApartmentId;
      ensure(unit._status === 'published' && !unit.fixture && validId(id) && !ids.has(id) &&
        unit.title?.trim() && !/^(?:testwohnung|test|demo|synthetic)\b/i.test(unit.title.trim()) &&
        typeof unit.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(unit.slug),
      'Review missing, duplicate or test apartment mappings.');
      ensure(typeof unit.description === 'string' && /[\p{L}\p{N}]/u.test(unit.description),
        'Replace the placeholder description for ' + unit.slug + ' before publication.');
      ids.add(id);
    }
    ensure(approved.length === ids.size && approved.every(id => ids.has(id)), 'Approved IDs differ from published inventory.');
    // Read the server-rendered booking shell only. Do not execute provider scripts.
    for (const unit of data.docs) {
      const html = await (await read('/buchen?unterkunft=' + unit.slug)).text();
      ensure(html.includes('Ihre Unterkunft direkt hier buchen') && !html.includes('Online-Buchung derzeit nicht verfügbar'),
        'The booking page for a published apartment is unavailable.');
    }
  }
  async function save(values) {
    for (const [name, value] of Object.entries(values)) {
      await render('/env-vars/' + name, 'PUT', { value });
      ensure(await variable(name) === value, 'Could not verify ' + name);
    }
  }
  async function deploy() {
    const created = await render('/deploys', 'POST', { commitId: revision });
    ensure(/^dep-[a-z0-9]+$/.test(created.id), 'Check deployment in Render.');
    for (let i = 0; i < 100; i++) {
      await wait(12000);
      const d = await render('/deploys/' + created.id);
      if (d.status === 'live' && d.commit?.id === revision) return;
      ensure(!/failed|canceled|deactivated/.test(d.status), 'Deployment failed.');
    }
    throw new Error('Deployment timed out.');
  }

  const before = await checkTarget();
  if (protect) {
    await save(locked);
    await deploy();
    await checkLock(preview);
    await checkLock(apex);
    return 'Verified access protection.';
  }
  for (const [name, value] of Object.entries({ ...locked, DEVELOPMENT_FIXTURES: 'false' })) {
    ensure(await variable(name) === value, 'Unexpected setting ' + name);
  }
  await checkHosts();
  await checkContent();
  if (!publish) return 'Checks passed. No changes made. Operator approval remains required.';
  ensure(await checkTarget() === before, 'Deployment changed during review.');
  let started = false;
  try {
    await save(live);
    started = true;
    await deploy();
    for (const path of ['/api/health', '/impressum', '/datenschutz']) {
      const response = await send(apex + path, {}, 'Public verification');
      ensure(response.status === 200, 'Public verification failed.');
      if (path === '/api/health') ensure((await response.json()).status === 'ok', 'Health check failed.');
      else checkLegal(await response.text(), path.slice(1));
    }
    return 'Verified deployment, health and legal routes. Complete the guest walkthrough.';
  } catch {
    try {
      await save(locked);
      if (started) await deploy();
      await checkLock(preview);
      await checkLock(apex);
    } catch { throw new Error('URGENT: verify active deploys, restore protected settings and confirm HTTP 401 on both hosts in Render.'); }
    throw new Error('Release failed. Verified access protection again.');
  }
}

function validId(id) {
  return typeof id === 'string' && /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) && !excluded.has(id);
}

function checkLegal(html, slug) {
  const article = html.match(/<article class="editorial-content">([\s\S]*?)<\/article>/)?.[1];
  ensure(article && /<p class="[^"]*preserve-lines[^"]*">\s*[^\s<]/.test(article) &&
    !/\b(lorem ipsum|platzhalter|entwurf|synthetic|testtext|mustertext|todo)\b/i.test(article),
  'Publish and review the final ' + slug + ' text.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  release(process.argv.slice(2), process.env.RENDER_API_KEY).then(console.log, error => {
    // Never print transport errors, response bodies, headers or configuration values.
    console.error(error instanceof SyntaxError ? 'Unexpected server response.' : error.message);
    process.exitCode = 1;
  });
}
