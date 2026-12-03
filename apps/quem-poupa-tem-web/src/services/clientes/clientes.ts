import { ErroCadastro } from "./clientes.errors";

type CadastroRequest = {
  nome: string;
  sobrenome: string;
  email: string;
  senha: string;
};

type CadastroResponse = {
  mensagem: string;
  dados: {
    nome: string;
    sobrenome: string;
    numeroConta: string;
  };
};

async function cadastrarCliente(
  dados: CadastroRequest,
): Promise<CadastroResponse> {
  const resposta = await fetch("/api/clientes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(dados),
  });

  if (!resposta.ok) {
    throw new ErroCadastro(resposta.status);
  }

  return await resposta.json();
}

export { cadastrarCliente };
