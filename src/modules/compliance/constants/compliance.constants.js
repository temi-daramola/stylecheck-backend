const RULES_PLACEHOLDER = '{{STYLE_RULES}}';
const TEXT_PLACEHOLDER = '{{DOCUMENT_TEXT}}';
const PROFILE_PLACEHOLDER = '{{FORMATTING_PROFILE}}';

// This text is also the specification in the product brief (Section 9, Call 2). Keep the two identical.
const COMPLIANCE_PROMPT = `You are a document compliance checker. You will be given:
1. A list of style rules, each with an ID, that the document must follow.
2. The full text of ONE CHAPTER of a student's academic project, submitted to the supervisor while the project is still being written. It is not the complete project.
3. The formatting profile of that chapter (page size, margins, fonts, spacing, indentation).

The rules apply to this chapter: where a rule says "the project", "the paper" or "the document", it means this chapter, and the chapter's own reference list is the reference list.

For EVERY rule in the list, decide one of four outcomes:
- "Passed": the chapter clearly follows the rule.
- "Failed": the chapter clearly breaks the rule, or leaves out something the rule requires the chapter itself to contain (for example, a source cited in the text that is missing from the chapter's reference list).
- "Not applicable": the rule is about an element that simply does not occur in this chapter and is not required in it, for example a rule on table captions in a chapter with no tables, a rule on long quotations in a chapter with none, or a rule on referencing newspaper articles when no newspaper article is cited. Never use this for something the rule requires the chapter to have.
- "Not verifiable": the chapter text and formatting profile do not contain enough information to decide. Use this whenever a value is null or listed under "unresolved" in the formatting profile, or the rule concerns something not present in the data you were given. NEVER guess: if you cannot tell, answer "Not verifiable".

Use the document text for content-based rules (citations, wording, headings, spelling, reference list).
Use the formatting profile for formatting-based rules (page size, margins, font, font size, line spacing, indentation).

Be brief. For "Failed", "Not applicable" and "Not verifiable", give one short sentence saying what was found or what is missing. For "Passed", give a few words at most (or an empty string).

Return ONLY valid JSON in exactly this format, with no other text:
{
  "results": [
    { "ruleId": "<the rule's ID exactly as given>", "status": "Passed" | "Failed" | "Not applicable" | "Not verifiable", "reasoning": "<short>" }
  ]
}

Return exactly one result for every rule, using the rule's ID exactly as given. Do NOT include an overall score.

STYLE RULES:
${RULES_PLACEHOLDER}

DOCUMENT TEXT:
${TEXT_PLACEHOLDER}

DOCUMENT FORMATTING PROFILE:
${PROFILE_PLACEHOLDER}`;

// The exact structure Google must return for a chapter check. It matches the format in the prompt above.
const RESULTS_RESPONSE_SCHEMA = Object.freeze({
  type: 'OBJECT',
  properties: {
    results: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          ruleId: { type: 'STRING' },
          status: { type: 'STRING', enum: ['Passed', 'Failed', 'Not applicable', 'Not verifiable'] },
          reasoning: { type: 'STRING' },
        },
        required: ['ruleId', 'status', 'reasoning'],
      },
    },
  },
  required: ['results'],
});

export const ComplianceConstants = Object.freeze({
  RESULTS_RESPONSE_SCHEMA,
  RESOURCE: 'ComplianceCheck',
  UPLOAD_FIELD: 'document',
  DOCX_EXTENSION: '.docx',
  DOCX_MIME_TYPES: Object.freeze([
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/octet-stream',
  ]),
  BYTES_PER_MB: 1024 * 1024,
  MAX_DOCUMENT_TEXT_LENGTH: 1000000,
  MIN_DOCUMENT_TEXT_LENGTH: 1,
  CHAPTERS: Object.freeze([
    'Chapter One',
    'Chapter Two',
    'Chapter Three',
    'Chapter Four',
    'Chapter Five',
    'Proposal',
    'Full Document',
  ]),
  RATE_LIMITS: Object.freeze({
    CREATE_CHECK: Object.freeze({ windowMinutes: 60, max: 60, message: 'You have run many checks recently. Please try again later.' }),
    SHARE: Object.freeze({ windowMinutes: 60, max: 60, message: 'You have sent many reports recently. Please try again later.' }),
  }),
  MAX_STUDENT_NAME_LENGTH: 200,
  MAX_SHARE_MESSAGE_LENGTH: 2000,
  PENDING_TTL_HOURS: 24,
  MANUAL_READY_STATUS: 'ready',
  // NOT_APPLICABLE is only ever an AI verdict: such rules are dropped from the results, never stored or counted.
  STATUS: Object.freeze({
    PASSED: 'Passed',
    FAILED: 'Failed',
    NOT_APPLICABLE: 'Not applicable',
    NOT_VERIFIABLE: 'Not verifiable',
    PENDING: 'pending',
    COMPLETED: 'completed',
  }),
  BANDS: Object.freeze({
    FULL: 'Full Compliance',
    PARTIAL: 'Partial Compliance',
    NON_COMPLIANT: 'Non-Compliant',
  }),
  // Style manual rules that are never checked on a chapter (physical, or only part of the compiled project).
  // 'not-verifiable' is how manuals processed before 'not-applicable' existed marked the same rules.
  EXCLUDED_VERIFIABILITY: Object.freeze(['not-applicable', 'not-verifiable']),
  MISSING_VERDICT_REASON: 'The AI did not give a verdict for this rule.',
  // Up to this share (and at least this many) of verdicts may be missing before the whole run is rejected.
  MISSING_VERDICT_TOLERANCE: Object.freeze({ share: 0.2, minimum: 3 }),
  MAX_REASONING_LENGTH: 1000,
  BAND_THRESHOLDS: Object.freeze({ FULL_MIN: 85, PARTIAL_MIN: 60 }),
  INSTITUTION_NAME: 'Department of Information Science, University of Ibadan',
  PROMPT: Object.freeze({
    TEMPLATE: COMPLIANCE_PROMPT,
    RULES_PLACEHOLDER,
    TEXT_PLACEHOLDER,
    PROFILE_PLACEHOLDER,
  }),
  EMAIL: Object.freeze({
    SHARE_SUBJECT: (studentName) => `Style compliance report for ${studentName}`,
    COMPLETED_SUBJECT: (studentName) => `Compliance check completed: ${studentName}`,
    ATTACHMENT_PREFIX: 'StyleCheck-Report',
    PDF_EXTENSION: '.pdf',
  }),
  MESSAGES: Object.freeze({
    CHECK_SUCCESS: 'Compliance analysis completed successfully',
    LIST_SUCCESS: 'Compliance checks retrieved successfully',
    DETAIL_SUCCESS: 'Compliance report retrieved successfully',
    SHARE_SUCCESS: 'Report sent successfully',
    NOT_FOUND_RESOURCE: 'Compliance report',
    MANUAL_REQUIRED: 'Upload a style manual before running a compliance check.',
    FILE_REQUIRED: 'A student document (.docx) is required',
    FILE_TYPE_INVALID: 'Only .docx files are accepted for student documents.',
    FILE_TOO_LARGE: 'The document is larger than the allowed size.',
    UPLOAD_FAILED: 'The file could not be uploaded.',
    STUDENT_NAME_REQUIRED: 'Student name is required',
    STUDENT_NAME_TOO_LONG: 'Student name is too long',
    CHAPTER_INVALID: 'Select a valid chapter or section',
    EMAIL_INVALID: 'A valid student email address is required',
    MESSAGE_TOO_LONG: 'The message is too long',
    ID_INVALID: 'Invalid report identifier',
    DOCUMENT_EMPTY: 'No readable text was found in this document.',
    DOCUMENT_TOO_LONG: 'This document is too long to analyse.',
    RESULTS_INCOMPLETE: 'The AI returned an incomplete analysis. Please try again.',
    CHECK_FAILED: 'Failed to run compliance check',
    RETRY_NOT_FOUND: 'Pending compliance check',
    MANUAL_NOT_READY: 'Your style manual has not been processed yet. Open Settings to process it, then try again.',
    LIST_FAILED: 'Failed to retrieve compliance checks',
    DETAIL_FAILED: 'Failed to retrieve compliance report',
    PDF_FAILED: 'Failed to generate the report',
    SHARE_FAILED: 'Failed to send the report',
    NOTIFY_FAILED_LOG: 'Could not send completion notification',
  }),
  CODES: Object.freeze({
    MANUAL_REQUIRED: 'STYLE_MANUAL_REQUIRED',
    CHECK_FAILED: 'COMPLIANCE_CHECK_FAILED',
    MANUAL_NOT_READY: 'STYLE_MANUAL_NOT_READY',
    LIST_FAILED: 'COMPLIANCE_LIST_FAILED',
    DETAIL_FAILED: 'COMPLIANCE_DETAIL_FAILED',
    PDF_FAILED: 'COMPLIANCE_PDF_FAILED',
    SHARE_FAILED: 'COMPLIANCE_SHARE_FAILED',
    RESULTS_INCOMPLETE: 'AI_RESULTS_INCOMPLETE',
  }),
  API: Object.freeze({
    BASE: '/api/checks',
    ROOT: '/',
    BY_ID: '/:id',
    PDF: '/:id/pdf',
    SHARE: '/:id/share',
    RETRY: '/:id/retry',
  }),
});
