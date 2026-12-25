const HAS_SCHEME = /^[a-z][a-z\d+.-]*:\/\//i;

/** Aceita "exemplo.com.br" e completa com https://. Devolve null se não parecer um endereço. */
export const toAnalyzableUrl = (input: string): string | null => {
  const text = input.trim();
  if (!text || /\s/.test(text)) return null;
  try {
    const url = new URL(HAS_SCHEME.test(text) ? text : `https://${text}`);
    const isWeb = url.protocol === 'http:' || url.protocol === 'https:';
    const isCompleteHost = url.hostname === 'localhost' || /[^.]\.[^.]/.test(url.hostname);
    return isWeb && isCompleteHost ? url.href : null;
  } catch {
    return null;
  }
};
