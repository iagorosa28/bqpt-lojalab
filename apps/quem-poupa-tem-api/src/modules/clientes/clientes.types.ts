type DadosCadastroCliente = {
  email: string;
  nome: string;
  sobrenome: string;
  senha: string;
};

type DadosCliente = {
  email: string;
  nome: string;
  sobrenome: string;
  senhaHash: string;
};

export type { DadosCadastroCliente, DadosCliente };
