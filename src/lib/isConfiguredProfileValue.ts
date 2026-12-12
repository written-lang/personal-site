export function isConfiguredProfileValue(value: string | null | undefined) {
  return Boolean(value?.trim() && !/(?:yourhandle|example\.com)/i.test(value));
}
