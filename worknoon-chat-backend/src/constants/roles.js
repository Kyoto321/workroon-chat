export const ROLES = Object.freeze({
  ADMIN: 'admin',
  AGENT: 'agent',
  CUSTOMER: 'customer',
  DESIGNER: 'designer',
  MERCHANT: 'merchant',
});

export const ALL_ROLES = Object.values(ROLES);

/**
 * Which roles a given role may initiate conversations with.
 * Enforced at conversation creation (Phase 2).
 */
export const CONVERSATION_PERMISSIONS = Object.freeze({
  [ROLES.CUSTOMER]: [ROLES.AGENT, ROLES.DESIGNER, ROLES.MERCHANT],
  [ROLES.AGENT]: [ROLES.CUSTOMER, ROLES.MERCHANT],
  [ROLES.DESIGNER]: [ROLES.CUSTOMER],
  [ROLES.MERCHANT]: [ROLES.CUSTOMER, ROLES.AGENT],
  [ROLES.ADMIN]: ALL_ROLES.filter((r) => r !== ROLES.ADMIN),
});
