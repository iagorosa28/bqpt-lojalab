export class ErroCadastro extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Erro ao cadastrar cliente: ${status}`);
    this.status = status;
  }
}
