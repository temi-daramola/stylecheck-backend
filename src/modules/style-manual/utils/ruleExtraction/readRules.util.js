/**
 * The list of rules inside the AI's answer. The prompt asks for {"rules": [...]}, but the model sometimes sends the
 * list on its own ([...]) or under another name, so every one of these shapes is accepted. Returns [] when the
 * answer holds no list at all.
 */
export function readRules(reply) {
  if (Array.isArray(reply)) return reply;
  if (Array.isArray(reply?.rules)) return reply.rules;
  if (reply && typeof reply === 'object') {
    const lists = Object.values(reply).filter(Array.isArray);
    if (lists.length === 1) return lists[0];
  }
  return [];
}
