import { common } from '@common/_index.js';
import { AdminConstants } from '@modules/admin/constants/admin.constants.js';

const { body, param } = common.utilities.validation;
const { validateRequest } = common.middleware;
const { MESSAGES, MAX_NAME_LENGTH, MAX_ACCOUNT_PASSWORD_LENGTH } = AdminConstants;

const nameAndEmail = [
  body('name')
    .isString().withMessage(MESSAGES.NAME_REQUIRED).bail()
    .trim().notEmpty().withMessage(MESSAGES.NAME_REQUIRED).bail()
    .isLength({ max: MAX_NAME_LENGTH }).withMessage(MESSAGES.NAME_TOO_LONG),
  body('email')
    .isString().withMessage(MESSAGES.EMAIL_REQUIRED).bail()
    .trim().notEmpty().withMessage(MESSAGES.EMAIL_REQUIRED).bail()
    .isEmail().withMessage(MESSAGES.EMAIL_INVALID),
];

export const createSupervisorValidation = [...nameAndEmail, validateRequest];

// The admin chooses the password and hands it over: it only has to be non-empty. It is never trimmed.
export const createAccountValidation = [
  ...nameAndEmail,
  body('password')
    .isString().withMessage(MESSAGES.PASSWORD_REQUIRED).bail()
    .isLength({ min: 1 }).withMessage(MESSAGES.PASSWORD_REQUIRED).bail()
    .isLength({ max: MAX_ACCOUNT_PASSWORD_LENGTH }).withMessage(MESSAGES.PASSWORD_TOO_LONG),
  validateRequest,
];

export const supervisorIdValidation = [param('id').isMongoId().withMessage(MESSAGES.ID_INVALID), validateRequest];

export const setActiveValidation = [
  param('id').isMongoId().withMessage(MESSAGES.ID_INVALID),
  body('isActive').isBoolean({ strict: true }).withMessage(MESSAGES.ACTIVE_MUST_BE_BOOLEAN),
  validateRequest,
];
