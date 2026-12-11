/**
 * Human sentences for every rule the contract can reject.
 *
 * The reader never shows a machine code: a verification tool that answers in
 * identifiers is not answering.
 */

const MESSAGES: Record<string, string> = {
  CASE_ID_EMPTY: "Give the case an identifier.",
  CASE_ID_TOO_LONG: "That identifier is longer than 64 characters.",
  CASE_ID_CHARSET:
    "Identifiers use lower-case letters, digits, dots, dashes and underscores, and start with a letter or digit.",
  CLAIM_TOO_SHORT: "The claim needs at least sixteen characters to be worth checking.",
  CLAIM_TOO_LONG: "The claim is longer than 600 characters after tidying.",
  SOURCE_EMPTY: "Every source needs a web address.",
  SOURCE_TOO_LONG: "That source address is longer than 300 characters.",
  SOURCE_SURROUNDING_SPACE: "Remove the spaces around the source address.",
  SOURCE_WHITESPACE: "A source address cannot contain spaces.",
  SOURCE_UNPARSEABLE: "That does not read as a web address.",
  SOURCE_NOT_HTTPS: "Sources must use a secure https address.",
  SOURCE_HAS_USERINFO: "Remove the username and password from the source address.",
  SOURCE_NO_HOST: "That source address has no host.",
  SOURCE_IP_LITERAL: "Use a named host rather than a bare number address.",
  SOURCES_EMPTY: "Add at least one source page.",
  SOURCES_TOO_MANY: "Five sources is the maximum.",
  SOURCES_DUPLICATE: "Two sources are the same address.",
  ADDRESS_NOT_CONFIGURED: "No contract address is configured for this network yet.",
  CHAIN_UNAVAILABLE: "The network could not be reached from this reader.",
  SIGNING_KEY_MISSING: "No signing key is configured, so writes are switched off.",
  CASE_ALREADY_EXISTS: "That case identifier is already taken on this contract.",
  CASE_NOT_FOUND: "No case with that identifier is registered.",
  CASE_REVOKED: "This case was revoked and can no longer be verified.",
  NOT_OWNER: "Only the contract owner can perform that action.",
  HOST_INVALID: "That host name is not usable.",
  HOST_IP_LITERAL: "The official host list does not accept bare number addresses.",
  HOST_NOT_LISTED: "That host is not on the official list.",
  DATABASE_MISSING:
    "No database is configured on this deployment, so drafts and the local index are disabled. Live contract reads still work.",
  UNKNOWN: "The contract rejected this request.",
};

export function humanMessage(code: string | null | undefined): string {
  if (!code) return "";
  return MESSAGES[code] ?? MESSAGES.UNKNOWN;
}

export default MESSAGES;
