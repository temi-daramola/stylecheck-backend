import { common } from '@common/_index.js';
import { StyleManualConstants } from '@modules/style-manual/constants/styleManual.constants.js';
import { utils } from '@modules/style-manual/utils/_index.js';

const { AppError, ExternalServiceError } = common.errors;
const { Layer } = common.constants;
const { MESSAGES, CODES, MAX_OUTPUT_TOKENS, REQUEST_TIMEOUT_MS } = StyleManualConstants;
const { buildRuleExtractionPrompt, normalizeRules, findUncoveredReferences, describeReply } = utils.ruleExtraction;
const UNPROCESSABLE = 422;

const rulesOf = (geminiResult) => (Array.isArray(geminiResult?.rules) ? geminiResult.rules : []);

/**
 * Sends a saved manual's text to the AI and returns the validated rules. Called with the controller as `this`.
 *
 * Pass 1 extracts everything. If the manual numbers its rules ([1], [2], ...), a generic check then lists any
 * number no extracted rule cites, and one follow-up request asks for just those. A failed follow-up fails the
 * whole processing (the manual stays saved and can be processed again): an incomplete rule list is worse than none.
 * The saved record is untouched on failure.
 *
 * Only the primary model is used: the rules are saved and used for every later check, so a busy AI service
 * should mean "try again", never a weaker answer from the fallback model. An empty first pass is a failed
 * answer too; the follow-up is only meant to fill a few gaps, not to rebuild the whole list.
 */
export async function extractRules(extractedText) {
  const options = { maxOutputTokens: MAX_OUTPUT_TOKENS, timeoutMs: REQUEST_TIMEOUT_MS, allowFallback: false };
  const first = await this.geminiAdapter.generateJson(buildRuleExtractionPrompt(extractedText), options);
  let rawRules = rulesOf(first);
  if (rawRules.length === 0) {
    // Show what the AI actually sent back, so an empty answer can be diagnosed from the server log.
    this.logger.error({ reply: describeReply(first), manualChars: extractedText.length }, MESSAGES.EMPTY_REPLY_LOG);
    throw new ExternalServiceError(MESSAGES.EXTRACTION_INCOMPLETE, { layer: Layer.EXTERNAL_API, code: CODES.EXTRACTION_INCOMPLETE });
  }

  const missing = findUncoveredReferences(extractedText, rawRules);
  if (missing.length > 0) {
    const followUp = await this.geminiAdapter.generateJson(
      buildRuleExtractionPrompt(extractedText, { onlyReferences: missing }),
      options
    );
    rawRules = [...rawRules, ...rulesOf(followUp)];
  }

  const rules = normalizeRules({ rules: rawRules });
  if (rules.length === 0) {
    throw new AppError(MESSAGES.NO_RULES_EXTRACTED, {
      statusCode: UNPROCESSABLE,
      code: CODES.NO_RULES_EXTRACTED,
      layer: Layer.CONTROLLER,
    });
  }

  const stillMissing = findUncoveredReferences(extractedText, rules);
  this.logger.info(
    { rules: rules.length, firstPass: rulesOf(first).length, followUpRequested: missing.length, stillUncovered: stillMissing },
    MESSAGES.EXTRACTION_SUMMARY_LOG
  );
  if (stillMissing.length > 0) {
    this.logger.warn({ uncovered: stillMissing }, MESSAGES.COVERAGE_GAP_LOG);
  }
  return rules;
}
