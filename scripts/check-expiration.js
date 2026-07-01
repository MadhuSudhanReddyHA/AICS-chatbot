// Optional expiry gate. By default the project runs normally.
// To re-enable expiry later, set AI_CS_CHATBOT_EXPIRY_DATE to an ISO timestamp.
// To disable the check entirely, set AI_CS_CHATBOT_DISABLE_EXPIRY=true.
const disableExpiry = process.env.AI_CS_CHATBOT_DISABLE_EXPIRY === 'true';
const expiryDate = process.env.AI_CS_CHATBOT_EXPIRY_DATE;

if (disableExpiry) {
  console.log('[AI CS Chatbot] Expiry check disabled.');
  process.exit(0);
}

if (!expiryDate) {
  console.log('[AI CS Chatbot] Expiry check not configured; continuing normally.');
  process.exit(0);
}

const cutoffUtc = new Date(expiryDate);
if (Number.isNaN(cutoffUtc.getTime())) {
  console.error('[AI CS Chatbot] Invalid AI_CS_CHATBOT_EXPIRY_DATE value.');
  process.exit(1);
}

const nowUtc = new Date();
if (nowUtc >= cutoffUtc) {
  console.error(`[AI CS Chatbot] This project expired on ${cutoffUtc.toISOString()}. Access disabled. Set AI_CS_CHATBOT_DISABLE_EXPIRY=true to re-enable it.`);
  process.exit(1);
}

console.log(`[AI CS Chatbot] Expiry check passed for ${cutoffUtc.toISOString()}.`);
process.exit(0);