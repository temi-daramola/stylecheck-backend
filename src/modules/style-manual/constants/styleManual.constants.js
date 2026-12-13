const PROMPT_TEXT_PLACEHOLDER = '{{STYLE_MANUAL_TEXT}}';
const PROMPT_FOCUS_PLACEHOLDER = '{{FOCUS}}';
const PROMPT_DECISIONS_PLACEHOLDER = '{{DEPARTMENT_DECISIONS}}';

// Decisions the department (the project owner) has made where the manual is silent, contradicts itself, or was
// written for the compiled project. They take precedence over the manual. Owner decisions, recorded 2026-12-12.
const DEPARTMENT_DECISIONS = `- Every chapter has its own reference list at its end. A statement that chapters must not have their own reference list (or that there is a single reference list for the whole project) is "not-applicable", with the reason "Concerns the compiled project; during supervision each chapter has its own reference list."
- Line spacing: the main text and the reference list are double-spaced. Always output this as TWO separate rules that apply: one rule "the main text is double-spaced" and one rule "the reference list is double-spaced", even when the manual states both in one sentence. Any statement that requires a different line spacing for the main text or for the reference list (for example 1.5 spacing for the main body, or single spacing within reference entries with 1.5 between them) must still be extracted, each as its own rule marked "not-applicable", with the reason "Superseded by the department's decision: the main text and reference list are double-spaced." Split that spacing requirement from the rest of its statement so the other requirements still apply. Line spacing rules for quotations are not affected by this decision.`;

// This text is also the specification in the product brief (Section 9, Call 1). Keep the two identical.
const RULE_EXTRACTION_PROMPT = `You are an expert analyst of academic style manuals and formatting guidelines. You will be given the full text of an institutional style manual. Your job is to extract EVERY rule it contains into a complete, structured, machine-readable list that will later be used to check student documents. Completeness and precision matter more than brevity. A rule you omit can never be checked.

HOW THE RULES WILL BE USED
The rules will be used to check ONE CHAPTER of a student's project or seminar paper at a time, as a Word (.docx) file, while the student is still writing it under a supervisor. The same chapter is checked again after each round of corrections. The compiled final project, its printing, binding, submission and defence are never checked with these rules.
The manual is written for the finished project, so it says "the project", "the paper", "the report", "throughout" or "all pages". Read these as "the chapter" and write the rule in chapter terms. For example, "a reference list at the end of the project" means a reference list at the end of the chapter, and "every cited source must be listed" means every source cited in the chapter appears in the chapter's reference list. Such rules apply to a chapter.

WHAT COUNTS AS A RULE
Any statement that requires, forbids, limits or fixes something about how a document must be written, formatted, structured, cited or referenced. This includes: mandatory requirements ("must", "shall", "is required"), prohibitions ("must not", "is not permitted", "avoid"), exact values (sizes, margins, spacing, limits, counts), mandatory formats, the required order and content of sections, naming and numbering conventions, and rules that apply only in particular cases. If the manual says it, and a document could comply or fail to comply, it is a rule.

HOW TO WORK
1. Read the entire text before writing anything, including headings, lists, tables, footnotes, sample pages and appendices.
2. Go through the manual part by part, in order, and extract every rule you find. Do not stop early and do not skip a part because it looks minor or repetitive.
3. Before you answer, check your work: re-scan the manual for every numbered or lettered item, every list entry and every table row, and confirm each one is covered by at least one rule. Add anything you missed.

GRANULARITY (the most important instruction)
- One rule = one single checkable requirement. NEVER merge several requirements into one rule, and NEVER summarise a group of rules into a general statement.
- If a rule, list or table contains several requirements, create a separate rule for each one. Example: a list of font settings for ten kinds of text becomes ten rules, one per kind of text, each with its own values. A rule for several source types (books, journals, websites) becomes one rule per source type. A rule with sub-parts (a), (b), (c) or (i), (ii), (iii) becomes one rule per sub-part.
- Keep every exact value: numbers, units, measurements, limits, ranges, counts, fonts, capitalisation, punctuation patterns, and examples given as the required form. Never replace a value with phrases such as "as specified", "appropriate", "various" or "the required size".
- Keep conditions: if a rule applies only to certain pages, sections, source types or situations, say so in the rule.
- If the same requirement is stated more than once, create one rule and cite every place it appears. If two statements conflict and no department decision below settles it, create both rules and say that they conflict in the description.
- Do not invent rules, and do not add requirements that the manual does not state. Do not include introductions, explanations, rationale, advice that is clearly optional, or administrative text that contains no requirement.

SOURCE REFERENCES
For each rule, record where it comes from, in the manual's own terms: its rule number or letter if it has one (for example "[15](b)"), otherwise its section or heading and, if useful, page. Use the manual's own numbering whenever it exists, but do not rely on numbering: some manuals have none.

CATEGORIES
Give each rule exactly one category: "formatting" (page layout, fonts, spacing, margins, alignment), "structure" (required sections, their order, numbering, chapter limits, page numbering, tables and figures), "content" (language, spelling, wording, what a section must contain, length limits), "citation" (in-text citations and quotations), "reference-list" (the reference list and its entry formats), or "submission" (binding, copies, approval, anything about physical or administrative submission).

RULES THAT DO NOT APPLY TO A CHAPTER
Still extract every rule; never omit one. Mark a rule "not-applicable" (see VERIFIABILITY) ONLY when it belongs to one of these two groups:
(a) It requires something physical, or something done outside the document file: the paper itself (weight, colour, quality), printing (for example printing on one side of the paper), binding, covers and spines, printed or bound copies, discs or other media, signatures, approvals, forms, and handing in or submitting copies.
(b) It concerns only the compiled final project, which a single chapter never contains: the title page, the certification or approval page, the dedication, the acknowledgements, the abstract and its keywords, the table of contents, the lists of tables, figures and plates, the order of the project's main sections, the total number of chapters, the numbering of the preliminary pages that come before Chapter One, and sample pages or templates of these.
Everything that can occur inside a chapter is never in group (b): chapter and section headings, the main text, language and spelling, paragraphs, margins, fonts, spacing, page numbers, section numbering, quotations, in-text citations, tables, figures and their captions, and the chapter's reference list with everything about it (that it starts on a new page, its heading, its spacing and indentation, its order and its entries).
If you are not certain that a rule belongs to group (a) or (b), it applies: do not mark it "not-applicable". Wrongly excluding a rule that applies to a chapter is a serious error; keeping a doubtful one is not.
For every "not-applicable" rule, give an "exclusionReason": one short sentence naming the physical action or the part of the compiled project it concerns.
MIXED STATEMENTS: if one statement contains a requirement that applies to a chapter and another that does not, split them into separate rules, so that the applicable requirement is never lost. For example, "white A4 paper of at least 80 grams shall be used for printing" becomes one rule "the page size is A4" (applies, formatting) and one rule "white paper of at least 80 grams is used for printing" (not-applicable). A font rule that lists chapter headings, the "References" heading and the "Appendices" heading together with the headings of preliminary pages (certification, dedication, acknowledgements, abstract, table of contents, lists of tables and figures) becomes one rule for the headings that occur in a chapter (chapter headings, "References", "Appendices"), which applies, and one not-applicable rule for the preliminary-page headings.

DECISIONS BY THE DEPARTMENT
These decisions take precedence over the manual wherever they disagree:
${PROMPT_DECISIONS_PLACEHOLDER}

VERIFIABILITY
State how a chapter in a Word (.docx) file can be checked against the rule:
- "formatting" if it depends on measurable formatting (page size, margins, fonts, sizes, spacing, indents, alignment, bold/italic, page-number placement);
- "text" if it depends on the written content (spelling, wording, citation and reference patterns, section headings and numbering, word limits);
- "both" if it needs formatting and text;
- "not-applicable" if it belongs to group (a) or (b) above, or a department decision says so.

OUTPUT
Return ONLY valid JSON in exactly this format, with no commentary, no explanations and no text outside the JSON:
{
  "rules": [
    {
      "ruleId": "R001",
      "sourceRef": "<where it comes from in the manual>",
      "category": "formatting | structure | content | citation | reference-list | submission",
      "verifiability": "formatting | text | both | not-applicable",
      "ruleName": "<short name, 2 to 8 words>",
      "description": "<the complete requirement in plain words, stating every exact value, limit and condition>",
      "exclusionReason": "<only for not-applicable rules: one short sentence; otherwise an empty string>"
    }
  ]
}
There is no limit on the number of rules. Return every rule. If the manual is long, still return every rule, keeping each description as short as exactness allows.
${PROMPT_FOCUS_PLACEHOLDER}
STYLE MANUAL TEXT:
${PROMPT_TEXT_PLACEHOLDER}`;

// Added to the prompt only for the follow-up call that asks for numbered items the first pass skipped.
const FOCUS_INSTRUCTION = (references) => `
FOCUS FOR THIS REQUEST
An earlier pass already extracted most of this manual, but it did not cover these numbered items: ${references}. In this request extract ONLY the rules found in those numbered items (and their sub-parts), following every instruction above exactly. Do not repeat rules from other parts of the manual.
`;

// The exact structure Google must return for the rule extraction. It matches the OUTPUT section of the prompt.
const RULES_RESPONSE_SCHEMA = Object.freeze({
  type: 'OBJECT',
  properties: {
    rules: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          ruleId: { type: 'STRING' },
          sourceRef: { type: 'STRING' },
          category: { type: 'STRING', enum: ['formatting', 'structure', 'content', 'citation', 'reference-list', 'submission'] },
          verifiability: { type: 'STRING', enum: ['formatting', 'text', 'both', 'not-applicable'] },
          ruleName: { type: 'STRING' },
          description: { type: 'STRING' },
          exclusionReason: { type: 'STRING' },
        },
        required: ['ruleId', 'sourceRef', 'category', 'verifiability', 'ruleName', 'description', 'exclusionReason'],
      },
    },
  },
  required: ['rules'],
});

export const StyleManualConstants = Object.freeze({
  RULES_RESPONSE_SCHEMA,
  RESOURCE: 'StyleManual',
  FILE_TYPES: Object.freeze(['pdf', 'docx']),
  STATUS: Object.freeze({ UPLOADED: 'uploaded', READY: 'ready' }),
  CATEGORIES: Object.freeze(['formatting', 'structure', 'content', 'citation', 'reference-list', 'submission']),
  // What the model may answer. 'not-applicable': not checked on a chapter (physical, or only in the compiled project).
  VERIFIABILITY: Object.freeze({
    FORMATTING: 'formatting',
    TEXT: 'text',
    BOTH: 'both',
    NOT_APPLICABLE: 'not-applicable',
  }),
  // When the model leaves a field out or invents a value: the safe defaults. A rule is only excluded when the model
  // also says why; otherwise it stays checkable (the check step can still answer "Not verifiable").
  DEFAULT_CATEGORY: 'content',
  DEFAULT_VERIFIABILITY: 'both',
  MAX_FILE_NAME_LENGTH: 255,
  MIN_EXTRACTED_TEXT_LENGTH: 200,
  MAX_RULES: 400,
  MAX_RULE_NAME_LENGTH: 200,
  MAX_RULE_DESCRIPTION_LENGTH: 1500,
  MAX_SOURCE_REF_LENGTH: 120,
  MAX_EXCLUSION_REASON_LENGTH: 300,
  RULE_ID_PREFIX: 'R',
  RULE_ID_PAD_LENGTH: 3,
  // Plenty of room for a long rule list: a truncated answer would silently lose rules.
  MAX_OUTPUT_TOKENS: 60000,
  // Long manuals produce long answers: allow more than the usual per-attempt limit.
  REQUEST_TIMEOUT_MS: 180000,
  COVERAGE: Object.freeze({
    // Numbered rules look like [12] or [ 12 ] (the PDF text sometimes adds a space).
    MARKER_PATTERN: /\[\s*(\d{1,3})\s*\]/g,
    // Only trust the check when the manual clearly numbers its rules this way.
    MIN_MARKERS: 5,
    // Do not follow up on a huge unexplained gap; something else is wrong.
    MAX_FOLLOW_UP_MARKERS: 60,
  }),
  PROMPT_TEXT_PLACEHOLDER,
  PROMPT_FOCUS_PLACEHOLDER,
  PROMPT_DECISIONS_PLACEHOLDER,
  DEPARTMENT_DECISIONS,
  RULE_EXTRACTION_PROMPT,
  FOCUS_INSTRUCTION,
  MESSAGES: Object.freeze({
    FETCH_SUCCESS: 'Style manual retrieved successfully',
    UPLOAD_SUCCESS: 'Style manual updated successfully',
    PROCESS_SUCCESS: 'Style manual processed successfully',
    NOTHING_TO_PROCESS: 'There is no uploaded style manual waiting to be processed.',
    FILE_NAME_REQUIRED: 'File name is required',
    FILE_NAME_TOO_LONG: 'File name is too long',
    FILE_TYPE_INVALID: 'File type must be pdf or docx',
    FILE_SIZE_INVALID: 'File size must be a non-negative number',
    TEXT_REQUIRED: 'Extracted text is required',
    TEXT_TOO_SHORT: 'This file has no readable text. Please upload a text-based PDF or a DOCX.',
    TEXT_TOO_LONG: 'The style manual text is too long',
    NO_RULES_EXTRACTED: 'No style rules could be found in this document. Please check that it is a style manual.',
    EXTRACTION_INCOMPLETE: 'The AI returned an incomplete answer while reading the style manual. Please process it again.',
    GET_FAILED: 'Failed to retrieve style manual',
    UPLOAD_FAILED: 'Failed to process style manual',
    SAVE_FAILED: 'Failed to save the style manual',
    EXTRACTION_SUMMARY_LOG: 'Style manual rules extracted',
    EMPTY_REPLY_LOG: 'The AI answered the style manual request but the answer holds no readable rules',
    COVERAGE_GAP_LOG: 'Numbered items in the manual are still not covered by any rule',
  }),
  CODES: Object.freeze({
    NO_RULES_EXTRACTED: 'NO_RULES_EXTRACTED',
    EXTRACTION_INCOMPLETE: 'STYLE_MANUAL_EXTRACTION_INCOMPLETE',
    GET_FAILED: 'STYLE_MANUAL_GET_FAILED',
    UPLOAD_FAILED: 'STYLE_MANUAL_UPLOAD_FAILED',
    NOTHING_TO_PROCESS: 'STYLE_MANUAL_NOTHING_TO_PROCESS',
  }),
  API: Object.freeze({
    BASE: '/api/manuals',
    ME: '/me',
    ROOT: '/',
    PROCESS: '/process',
  }),
});
