export const CONVERSATION_TYPES = Object.freeze({
  CUSTOMER_AGENT: 'customer_agent',
  CUSTOMER_DESIGNER: 'customer_designer',
  CUSTOMER_MERCHANT: 'customer_merchant',
  MERCHANT_AGENT: 'merchant_agent',
});

export function resolveConversationType(roleA, roleB) {
  const pair = [roleA, roleB].sort().join('_');

  const map = {
    agent_customer: CONVERSATION_TYPES.CUSTOMER_AGENT,
    customer_designer: CONVERSATION_TYPES.CUSTOMER_DESIGNER,
    customer_merchant: CONVERSATION_TYPES.CUSTOMER_MERCHANT,
    agent_merchant: CONVERSATION_TYPES.MERCHANT_AGENT,
  };

  return map[pair] ?? `${roleA}_${roleB}`;
}
