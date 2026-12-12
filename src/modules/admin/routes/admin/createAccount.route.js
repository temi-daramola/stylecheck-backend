import { common } from '@common/_index.js';
import { adapters } from '@adapters/_index.js';
import { AdminConstants } from '@modules/admin/constants/admin.constants.js';
import { createAccountValidation } from '@modules/admin/dto/admin.dto.js';

const { asyncHandler } = common.middleware;
const { http } = common.constants;
const { rateLimitAdapter } = adapters.rateLimit;

/** Adds a supervisor account with an admin-chosen password, without sending an invitation. */
export function createAccountRoute(router, { adminController }, guards) {
  const limiter = rateLimitAdapter.createLimiter({ ...AdminConstants.RATE_LIMITS.INVITE, keyBy: (req) => req.user.id });

  router.post(
    AdminConstants.API.ACCOUNTS,
    ...guards,
    limiter,
    createAccountValidation,
    asyncHandler(async (req, res) => {
      const { name, email, password } = req.body;
      res.status(http.STATUS_CODES.CREATED).json(await adminController.createAccount({ name, email, password }));
    })
  );
}
