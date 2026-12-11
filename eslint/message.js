/** Every lint message has three parts, for people and for AI agents that correct themselves from lint output. */
export const message = (what, why, fix) => `${what}\nWhy: ${why}\nFix: ${fix}`;
