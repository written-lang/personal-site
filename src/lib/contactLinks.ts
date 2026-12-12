export function getPhoneHref(phone: string | null | undefined) {
  const formattedPhone = (phone ?? "").replace(/[^\d+]/g, "");
  return /^\+?\d{7,15}$/.test(formattedPhone) ? `tel:${formattedPhone}` : null;
}

export function getWhatsAppHref(phone: string | null | undefined) {
  const digits = (phone ?? "").replace(/\D/g, "");
  return /^\d{7,15}$/.test(digits) ? `https://wa.me/${digits}` : null;
}
