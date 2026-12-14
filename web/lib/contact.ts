export function getWhatsAppUrl() {
  const number = process.env.BUSINESS_WHATSAPP_NUMBER?.replace(/[\s()+-]/g, "");
  if (!number || !/^[1-9]\d{7,14}$/.test(number)) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent("Hi, I’d like a quote for PVC interior work.")}`;
}
