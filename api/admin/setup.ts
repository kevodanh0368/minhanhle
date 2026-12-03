import {
  checkAuthRateLimit,
  claimFirstAdmin,
  isAdminConfigured,
  issueAdminToken,
  readJsonBody,
  sendJson,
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
      error: 'Bạn đã thử quá nhiều lần. Vui lòng thử lại sau ít phút.',
    });
    return;
  }

  if (isAdminConfigured()) {
    sendJson(res, 409, {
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

  const claimed = claimFirstAdmin(username, password);
  if (!claimed) {
    sendJson(res, 409, {
      error: 'Tài khoản quản trị đã được thiết lập. Vui lòng đăng nhập.',
    });
    return;
  }

  const token = issueAdminToken(username);
  sendJson(res, 201, { token, username });
}
