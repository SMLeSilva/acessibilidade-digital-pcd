/** Os seis primeiros vêm do campo "code" da API; os demais são detectados aqui. */
const ERROR_MESSAGES = {
  blocked: {
    title: 'Este site bloqueou nossa visita automática.',
    advice: 'Alguns sites fazem isso para se proteger de robôs — não é erro seu. Tente outra página do mesmo site ou um site diferente.',
    canRetry: false
  },
  login_required: {
    title: 'Esta página pede login, e a análise só enxerga páginas públicas.',
    advice: 'Se o site tiver uma página aberta (início, sobre, contato), teste ela.',
    canRetry: false
  },
  timeout: {
    title: 'O site demorou demais para responder.',
    advice: 'Pode ser instabilidade dele — tente de novo em alguns minutos.',
    canRetry: true
  },
  not_found: {
    title: 'Essa página não existe.',
    advice: 'O site respondeu, mas não encontrou esse endereço. Confira se o link está certo ou teste a página inicial do site.',
    canRetry: false
  },
  site_error: {
    title: 'O site respondeu com um erro.',
    advice: 'O problema está no site, não em você. Tente de novo em alguns minutos.',
    canRetry: true
  },
  unreachable: {
    title: 'Não conseguimos abrir esse site.',
    advice: 'Confira se o endereço está escrito certo. Se estiver, o site pode estar fora do ar.',
    canRetry: true
  },
  invalid_url: {
    title: 'Esse endereço não parece completo.',
    advice: 'Confira se está como exemplo.com.br ou cole o link direto da barra do navegador.',
    canRetry: false
  },
  server_offline: {
    title: 'Nosso servidor não respondeu.',
    advice: 'Confira sua conexão com a internet e tente de novo em alguns minutos.',
    canRetry: true
  },
  unknown: {
    title: 'Não foi possível analisar este site.',
    advice: 'Algo deu errado do nosso lado ou no site. Tente de novo ou teste outro endereço.',
    canRetry: true
  }
};

export type ErrorKind = keyof typeof ERROR_MESSAGES;

export class AnalysisError extends Error {
  readonly kind: ErrorKind;
  /** Informação curta para quem entende de tecnologia. */
  readonly detail: string;

  constructor(kind: ErrorKind, detail: string) {
    super(detail);
    this.kind = kind;
    this.detail = detail;
  }
}

const isErrorKind = (code: unknown): code is ErrorKind =>
  typeof code === 'string' && Object.hasOwn(ERROR_MESSAGES, code);

export const getErrorMessage = (kind: ErrorKind) => ERROR_MESSAGES[kind];

export const errorFromResponse = async (response: Response): Promise<AnalysisError> => {
  if (response.status === 422) return new AnalysisError('invalid_url', 'a API recusou o endereço (HTTP 422)');

  const body = await response.json().catch(() => null);
  const kind = isErrorKind(body?.code) ? body.code : 'unknown';
  const detail = body?.site_status
    ? `${kind}, o site respondeu HTTP ${body.site_status}`
    : `${kind}, a API respondeu HTTP ${response.status}`;
  return new AnalysisError(kind, detail);
};
