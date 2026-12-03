import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface ApiRequest extends IncomingMessage {
  body?: unknown;
  ip?: string;
}

interface ApiResponse extends ServerResponse {
  status?: (code: number) => ApiResponse;
  json?: (data: unknown) => void;
}

interface ClaimedAdminCredential {
  username: string;
  salt: Buffer;
  hash: Buffer;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

interface TokenPayload {
  u: string;
  exp: number;
  jti: string;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_ATTEMPTS = 15;

const ephemeralSigningKey: Buffer = crypto.randomBytes(32);
let claimedAdmin: ClaimedAdminCredential | null = null;
const revokedTokenIds = new Set<string>();
const authRateLimits = new Map<string, RateBucket>();

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!password) return null;
  const username = process.env.ADMIN_USERNAME?.trim() || 'admin';
  return { username, password };
}

function isAdminConfigured(): boolean {
  return getEnvAdminCredentials() !== null || claimedAdmin !== null;
}

function getSigningKey(): Buffer {
  const sessionSecret = process.env.SESSION_SECRET?.trim();
  if (sessionSecret) {
    return crypto.createHash('sha256').update(sessionSecret, 'utf8').digest();
  }
  const envCreds = getEnvAdminCredentials();
  if (envCreds) {
    return crypto
      .createHmac('sha256', envCreds.password)
      .update(`yearbook-admin-session:${envCreds.username}`)
      .digest();
  }
  return ephemeralSigningKey;
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function safeEqualStrings(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256Buffer(a), sha256Buffer(b));
}

function verifyAdminCredentials(username: string, password: string): boolean {
  const envCreds = getEnvAdminCredentials();
  if (envCreds) {
    const userOk = safeEqualStrings(username, envCreds.username);
    const passOk = safeEqualStrings(password, envCreds.password);
    return userOk && passOk;
  }

  if (!claimedAdmin) return false;
  const userOk = safeEqualStrings(username, claimedAdmin.username);
  const derived = crypto.scryptSync(password, claimedAdmin.salt, 64);
  const passOk =
    derived.length === claimedAdmin.hash.length &&
    crypto.timingSafeEqual(derived, claimedAdmin.hash);
  return userOk && passOk;
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac('sha256', getSigningKey())
    .update(payloadB64)
    .digest('base64url');
}

function issueAdminToken(username: string): string {
  const payload: TokenPayload = {
    u: username,
    exp: Date.now() + SESSION_TTL_MS,
    jti: crypto.randomBytes(16).toString('base64url'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url',
  );
  return `${payloadB64}.${signPayload(payloadB64)}`;
}

function extractBearerToken(req: ApiRequest): string | null {
  const rawHeader = req.headers.authorization;
  const header = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function verifyAdminToken(token: string | null): TokenPayload | null {
  if (!token) return null;
  const dotIndex = token.indexOf('.');
  if (dotIndex <= 0) return null;
  const payloadB64 = token.slice(0, dotIndex);
  const providedSig = token.slice(dotIndex + 1);
  if (!payloadB64 || !providedSig) return null;

  const expectedSig = signPayload(payloadB64);
  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const json = Buffer.from(payloadB64, 'base64url').toString('utf8');
    const parsed = JSON.parse(json) as Partial<TokenPayload>;
    if (
      typeof parsed.u !== 'string' ||
      typeof parsed.exp !== 'number' ||
      typeof parsed.jti !== 'string'
    ) {
      return null;
    }
    if (parsed.exp <= Date.now() || revokedTokenIds.has(parsed.jti)) {
      return null;
    }
    return { u: parsed.u, exp: parsed.exp, jti: parsed.jti };
  } catch {
    return null;
  }
}

function checkAuthRateLimit(req: ApiRequest): boolean {
  const forwarded = req.headers['x-forwarded-for'];
  const firstForwarded = Array.isArray(forwarded)
    ? forwarded[0]
    : forwarded?.split(',')[0]?.trim();
  const ip = firstForwarded || req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = authRateLimits.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    authRateLimits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_MAX_ATTEMPTS) {
    return false;
  }
  bucket.count += 1;
  return true;
}

async function readJsonBody(
  req: ApiRequest,
): Promise<Record<string, unknown> | null> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object'
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let settled = false;

    const done = (value: Record<string, unknown> | null) => {
      if (!settled) {
        settled = true;
        resolve(value);
      }
    };

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > 65536) {
        done(null);
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        done(null);
        return;
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        done(
          parsed && typeof parsed === 'object'
            ? (parsed as Record<string, unknown>)
            : null,
        );
      } catch {
        done(null);
      }
    });

    req.on('error', () => done(null));
  });
}

function sendJson(res: ApiResponse, statusCode: number, data: unknown): void {
  res.setHeader('Cache-Control', 'no-store');
  if (typeof res.status === 'function') {
    const next = res.status(statusCode);
    if (typeof next.json === 'function') {
      next.json(data);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function resolveAction(req: ApiRequest): string {
  const url = new URL(req.url || '/api/admin', 'http://localhost');
  const queryAction = url.searchParams.get('action')?.trim();
  if (queryAction) {
    return queryAction.replace(/^\/+|\/+$/g, '');
  }
  const match = url.pathname.match(/\/api\/admin\/([^/]+)/);
  return match ? match[1] : 'status';
}

export default async function handler(
  req: ApiRequest,
  res: ApiResponse,
): Promise<void> {
  const action = resolveAction(req);
  const method = (req.method || 'GET').toUpperCase();

  if (action === 'status') {
    if (method !== 'GET') {
      sendJson(res, 405, { error: 'Method not allowed' });
      return;
    }
    const verified = verifyAdminToken(extractBearerToken(req));
    sendJson(res, 200, {
      configured: isAdminConfigured(),
      envConfigured: getEnvAdminCredentials() !== null,
      authenticated: verified !== null,
      username: verified?.u ?? null,
    });
    return;
  }

  if (action === 'setup') {
    if (method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed' });
      return;
    }
    if (!checkAuthRateLimit(req)) {
      sendJson(res, 429, {
        error: 'Bạn đã thử quá nhiều lần. Vui lòng thử lại sau ít phút.',
      });
      return;
    }
    if (isAdminConfigured()) {
      sendJson(res, 409, {
        configured: true,
        error: 'Tài khoản quản trị đã được thiết lập. Vui lòng đăng nhập.',
      });
      return;
    }

    const body = await readJsonBody(req);
    const username =
      typeof body?.username === 'string' ? body.username.trim() : '';
    const password =
      typeof body?.password === 'string' ? body.password.trim() : '';

    if (username.length < 3 || username.length > 60) {
      sendJson(res, 400, {
        error: 'Tên đăng nhập cần từ 3 đến 60 ký tự.',
      });
      return;
    }
    if (password.length < 6 || password.length > 100) {
      sendJson(res, 400, {
        error: 'Mật khẩu cần từ 6 đến 100 ký tự.',
      });
      return;
    }

    const salt = crypto.randomBytes(16);
    const hash = crypto.scryptSync(password, salt, 64);
    claimedAdmin = { username, salt, hash };

    const token = issueAdminToken(username);
    sendJson(res, 201, { token, username });
    return;
  }

  if (action === 'login') {
    if (method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed' });
      return;
    }
    if (!checkAuthRateLimit(req)) {
      sendJson(res, 429, {
        error: 'Bạn đã thử đăng nhập quá nhiều lần. Vui lòng thử lại sau ít phút.',
      });
      return;
    }
    if (!isAdminConfigured()) {
      sendJson(res, 409, {
        configured: false,
        error: 'Chưa thiết lập tài khoản quản trị. Vui lòng kích hoạt lần đầu.',
      });
      return;
    }

    const body = await readJsonBody(req);
    const username =
      typeof body?.username === 'string' ? body.username.trim() : '';
    const password =
      typeof body?.password === 'string' ? body.password.trim() : '';

    if (!username || !password || !verifyAdminCredentials(username, password)) {
      sendJson(res, 401, {
        error: 'Tên đăng nhập hoặc mật khẩu không đúng.',
      });
      return;
    }

    const token = issueAdminToken(username);
    sendJson(res, 200, { token, username });
    return;
  }

  if (action === 'logout') {
    if (method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed' });
      return;
    }
    const verified = verifyAdminToken(extractBearerToken(req));
    if (verified) {
      revokedTokenIds.add(verified.jti);
    }
    sendJson(res, 200, { ok: true });
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
}
