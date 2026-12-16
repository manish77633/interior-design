export function getWhatsAppUrl() {
  const configuredNumber = process.env.BUSINESS_WHATSAPP_NUMBER?.replace(/[\s()+-]/g, "");
  const number = configuredNumber && /^[1-9]\d{9,14}$/.test(configuredNumber)
    ? (configuredNumber.length === 10 ? `91${configuredNumber}` : configuredNumber)
    : "917976466048";
  return `https://wa.me/${number}?text=${encodeURIComponent("Hi, I’d like a quote for PVC interior work.")}`;
}
