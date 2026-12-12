import { ComplianceConstants } from '@modules/compliance/constants/compliance.constants.js';

const { EXCLUDED_VERIFIABILITY } = ComplianceConstants;

/**
 * The style manual rules that are checked on a chapter. Rules the extraction marked as not applying to a chapter
 * (paper, binding, signatures, title page, abstract ...) are never sent to the AI and never appear in a result.
 */
export const checkableRules = (rules) => rules.filter((rule) => !EXCLUDED_VERIFIABILITY.includes(rule.verifiability));
