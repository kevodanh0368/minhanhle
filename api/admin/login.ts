import {
  checkAuthRateLimit,
  isAdminConfigured,
  issueAdminToken,
  readJsonBody,
  sendJson,
  verifyAdminCredentials,
} from '../_lib/adminAuth.ts';
import type { ApiRequest, ApiResponse } from '../_lib/adminAuth.ts';

export default async function handler(
  req: ApiRequest,
  res: ApiResponse,
): Promise<void> {
  if (req.method !== 'POST') {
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
}
