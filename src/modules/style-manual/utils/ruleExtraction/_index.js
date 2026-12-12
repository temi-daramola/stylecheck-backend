import { buildRuleExtractionPrompt } from '@modules/style-manual/utils/ruleExtraction/buildRuleExtractionPrompt.util.js';
import { normalizeRules } from '@modules/style-manual/utils/ruleExtraction/normalizeRules.util.js';
import { findUncoveredReferences, findNumberedMarkers } from '@modules/style-manual/utils/ruleExtraction/findUncoveredReferences.util.js';
import { describeReply } from '@modules/style-manual/utils/ruleExtraction/describeReply.util.js';
import { readRules } from '@modules/style-manual/utils/ruleExtraction/readRules.util.js';

export const ruleExtraction = Object.freeze({
  readRules,
  describeReply,
  buildRuleExtractionPrompt,
  normalizeRules,
  findUncoveredReferences,
  findNumberedMarkers,
});
