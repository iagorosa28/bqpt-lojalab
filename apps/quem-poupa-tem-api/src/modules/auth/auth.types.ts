type DadosParaCriarSessao = {
  cliente_id: string;
  token_hash: string;
  csrf_token: string;
};

type DadosDaConsultaSessao = {
  cliente_id: string;
  csrf_token: string;
};

export type { DadosParaCriarSessao, DadosDaConsultaSessao };
