import { AuthConstants } from '@modules/auth/constants/auth.constants.js';

const { REFRESH_COOKIE_NAME, REFRESH_TOKEN_BODY_FIELD, MAX_REFRESH_TOKEN_LENGTH } = AuthConstants;

/**
 * The refresh token a request carries. The frontend keeps it in localStorage and sends it in the body, because the
 * frontend and backend are on different sites and browsers drop cross-site cookies; the cookie is still read as a
 * fallback. Returns null when there is none.
 */
export function readRefreshToken(req) {
  const fromBody = req.body?.[REFRESH_TOKEN_BODY_FIELD];
  if (typeof fromBody === 'string' && fromBody.length > 0 && fromBody.length <= MAX_REFRESH_TOKEN_LENGTH) {
    return fromBody;
  }
  return req.cookies?.[REFRESH_COOKIE_NAME] ?? null;
}
