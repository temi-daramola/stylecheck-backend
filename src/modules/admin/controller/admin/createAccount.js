import { common } from '@common/_index.js';
import { AdminConstants } from '@modules/admin/constants/admin.constants.js';
import { SupervisorConstants } from '@modules/supervisor/constants/supervisor.constants.js';
import { utils } from '@modules/admin/utils/_index.js';

const { ResponseUtils } = common.utilities;
const { AppError, ConflictError } = common.errors;
const { Layer } = common.constants;
const { MESSAGES, CODES } = AdminConstants;

/**
 * Creates a supervisor account with a password the admin chose, to hand over directly. No invitation email is
 * sent, so the email address does not have to be a real inbox. The account can sign in straight away.
 */
export async function createAccount({ name, email, password }) {
  try {
    const passwordHash = await this.passwordAdapter.hash(password);

    let supervisor;
    try {
      supervisor = await this.supervisorDAO.create({ name, email, passwordHash, role: SupervisorConstants.ROLES.SUPERVISOR });
    } catch (error) {
      if (error instanceof ConflictError) {
        throw new ConflictError(MESSAGES.EMAIL_TAKEN, { layer: Layer.CONTROLLER, cause: error });
      }
      throw error;
    }

    return ResponseUtils.success(MESSAGES.ACCOUNT_CREATED, { supervisor: utils.toSupervisorDto(supervisor) });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(MESSAGES.CREATE_FAILED, {
      code: CODES.CREATE_FAILED,
      isOperational: false,
      layer: Layer.CONTROLLER,
      cause: error,
    });
  }
}
