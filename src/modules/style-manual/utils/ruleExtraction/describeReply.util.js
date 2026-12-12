const PREVIEW_CHARS = 2000;

/**
 * A log-safe description of whatever the AI returned: its shape (list, object, text ...), its top-level keys,
 * its size and the start of it. Used only when an answer holds no readable rules, to show what came back instead.
 */
export function describeReply(reply) {
  const text = JSON.stringify(reply) ?? '';
  const type = Array.isArray(reply) ? 'array' : reply === null ? 'null' : typeof reply;
  return {
    type,
    keys: type === 'object' ? Object.keys(reply) : [],
    length: Array.isArray(reply) ? reply.length : undefined,
    sizeChars: text.length,
    preview: text.slice(0, PREVIEW_CHARS),
  };
}
