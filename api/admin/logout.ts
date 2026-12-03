import {
  extractBearerToken,
  revokeAdminToken,
  sendJson,
} from '../_lib/adminAuth.ts';
import type { ApiRequest, ApiResponse } from '../_lib/adminAuth.ts';

export default function handler(req: ApiRequest, res: ApiResponse): void {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  revokeAdminToken(extractBearerToken(req));
  sendJson(res, 200, { ok: true });
}
