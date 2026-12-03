import {
  extractBearerToken,
  isAdminConfigured,
  sendJson,
  verifyAdminToken,
} from '../_lib/adminAuth.ts';
import type { ApiRequest, ApiResponse } from '../_lib/adminAuth.ts';

export default function handler(req: ApiRequest, res: ApiResponse): void {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const verified = verifyAdminToken(extractBearerToken(req));
  sendJson(res, 200, {
    configured: isAdminConfigured(),
    authenticated: verified !== null,
    username: verified?.u ?? null,
  });
}
