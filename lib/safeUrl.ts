// CMS'ten gelen bağlantıları href'e koymadan önce doğrular.
// Yalnızca http/https kabul edilir; javascript:, data: vb. şemalar reddedilir.
export function safeHttpUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

const EMAIL_PATTERN = /^[^\s@<>"'()]+@[^\s@<>"'()]+\.[^\s@<>"'()]+$/;

export function safeEmail(value: string | undefined): string | undefined {
  return value && EMAIL_PATTERN.test(value) ? value : undefined;
}
