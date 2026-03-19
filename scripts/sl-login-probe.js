const https = require('https');

const TARGET_HOST = process.env.SL_HOST || 'b1.ativy.com';
const TARGET_PORT = Number(process.env.SL_PORT || 50682);
const TARGET_PATH = process.env.SL_PATH || '/b1s/v1/Login';
const COMPANY_DB = process.env.SL_COMPANY_DB || 'LOG_TESTE';
const USERNAME = process.env.SL_USERNAME || 'manager';
const ATTEMPTS = Number(process.env.SL_ATTEMPTS || 10);

let PASSWORD = process.env.SL_PASSWORD || '';

function redact(str) {
  if (!str) return str;
  if (!PASSWORD) return String(str);
  return String(str).split(PASSWORD).join('***');
}

function parseCookies(setCookie) {
  const arr = Array.isArray(setCookie) ? setCookie : (setCookie ? [setCookie] : []);
  const pairs = [];
  for (const c of arr) {
    const first = String(c).split(';')[0];
    const idx = first.indexOf('=');
    if (idx === -1) continue;
    pairs.push([first.slice(0, idx), first.slice(idx + 1)]);
  }
  return Object.fromEntries(pairs);
}

function readHidden(prompt) {
  return new Promise((resolve) => {
    process.stdout.write(prompt);
    const stdin = process.stdin;
    const previousRawMode = stdin.isRaw;
    try {
      stdin.setRawMode(true);
    } catch {}
    stdin.resume();
    stdin.setEncoding('utf8');

    let value = '';
    const onData = (ch) => {
      if (ch === '\r' || ch === '\n') {
        stdin.pause();
        try {
          stdin.setRawMode(Boolean(previousRawMode));
        } catch {}
        stdin.removeListener('data', onData);
        process.stdout.write('\n');
        resolve(value);
        return;
      }
      if (ch === '\u0003') {
        process.stdout.write('\n');
        process.exit(130);
      }
      if (ch === '\u0008' || ch === '\u007f') {
        value = value.slice(0, -1);
        return;
      }
      value += ch;
    };
    stdin.on('data', onData);
  });
}

function requestOnce({ cookie } = {}) {
  return new Promise((resolve) => {
    const payload = JSON.stringify({
      CompanyDB: COMPANY_DB,
      UserName: USERNAME,
      Password: PASSWORD,
    });

    const req = https.request(
      {
        hostname: TARGET_HOST,
        port: TARGET_PORT,
        path: TARGET_PATH,
        method: 'POST',
        rejectUnauthorized: false,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
          ...(cookie ? { Cookie: cookie } : null),
        },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
        res.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf8');
          const cookies = parseCookies(res.headers['set-cookie']);
          let parsed = null;
          try {
            parsed = JSON.parse(body);
          } catch {
            parsed = body;
          }
          resolve({
            status: res.statusCode,
            routeId: cookies.ROUTEID || null,
            b1session: cookies.B1SESSION || null,
            body: parsed,
          });
        });
      }
    );

    req.on('error', (err) => resolve({ error: { code: err.code, message: err.message } }));
    req.setTimeout(15000, () => {
      req.destroy(new Error('timeout'));
    });
    req.write(payload);
    req.end();
  });
}

function summarize(result) {
  if (result.error) return { error: result.error };
  const error = result.body?.error;
  const code = error?.code ?? null;
  const message = error?.message?.value ?? error?.message ?? null;
  return {
    status: result.status,
    routeId: result.routeId,
    b1session: result.b1session ? 'present' : null,
    errorCode: code,
    errorMessage: message ? redact(String(message).slice(0, 160)) : null,
  };
}

async function main() {
  if (!PASSWORD) {
    PASSWORD = await readHidden('Password: ');
  }
  if (!PASSWORD) {
    process.stderr.write('Missing password. Provide SL_PASSWORD env var or type it when prompted.\n');
    process.exitCode = 1;
    return;
  }

  const base = [];
  for (let i = 0; i < ATTEMPTS; i++) {
    const r = await requestOnce();
    base.push(r);
    console.log(JSON.stringify({ attempt: i + 1, ...summarize(r) }));
  }

  const routeIds = Array.from(new Set(base.map((r) => r.routeId).filter(Boolean)));
  for (const rid of routeIds) {
    const cookie = `ROUTEID=${rid}`;
    const r = await requestOnce({ cookie });
    console.log(JSON.stringify({ pinRoute: rid, ...summarize(r) }));
  }
}

main().catch((e) => {
  process.stderr.write(String(e?.stack || e));
  process.exitCode = 1;
});
