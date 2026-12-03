import { beforeEach, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CadastroForm from "../../../features/cadastro/CadastroForm";
import { cadastrarCliente } from "../../../services/clientes/clientes";
import { ErroCadastro } from "../../../services/clientes/clientes.errors";
import { calcularSha256 } from "../../../utils/sha256";

vi.mock("../../../services/clientes/clientes", () => ({
  cadastrarCliente: vi.fn(),
}));

vi.mock("../../../utils/sha256", () => ({
  calcularSha256: vi.fn(),
}));

const respostaSucesso = {
  mensagem: "Cadastro realizado com sucesso.",
  dados: {
    nome: "Ana",
    sobrenome: "Silva",
    numeroConta: "00000001",
  },
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(calcularSha256).mockResolvedValueOnce("a".repeat(64));
});

async function preencherCadastro(
  usuario: ReturnType<typeof userEvent.setup>,
  confirmacao = "Senha123!",
) {
  await usuario.type(screen.getByLabelText("Nome"), "Ana");
  await usuario.type(screen.getByLabelText("Sobrenome"), "Silva");
  await usuario.type(screen.getByLabelText("E-mail"), "ana@exemplo.com");
  await usuario.type(screen.getByLabelText("Senha"), "Senha123!");
  await usuario.type(screen.getByLabelText("Confirmar Senha"), confirmacao);
}

it("mostra erro quando as senhas são diferentes", async () => {
  const usuario = userEvent.setup();
  render(<CadastroForm />);

  await preencherCadastro(usuario, "Outra123!");
  await usuario.click(screen.getByRole("button", { name: "Enviar inscrição" }));

  expect(screen.getByRole("alert")).toHaveTextContent(
    "As senhas precisam ser iguais.",
  );

  expect(cadastrarCliente).not.toHaveBeenCalled();
});

it("mostra a confirmação quando o cadastro é concluído", async () => {
  vi.mocked(cadastrarCliente).mockResolvedValueOnce(respostaSucesso);

  const usuario = userEvent.setup();
  render(<CadastroForm />);

  await preencherCadastro(usuario);
  await usuario.click(screen.getByRole("button", { name: "Enviar inscrição" }));

  await waitFor(() => {
    expect(screen.getByRole("status")).toHaveTextContent(
      "Cadastro realizado com sucesso.",
    );
  });
  expect(screen.getAllByText("Cadastro realizado com sucesso.")).toHaveLength(
    2,
  );

  expect(calcularSha256).toHaveBeenCalled();
  expect(cadastrarCliente).toHaveBeenCalledWith({
    nome: "Ana",
    sobrenome: "Silva",
    email: "ana@exemplo.com",
    senha: "a".repeat(64),
  });
});

it("associa a mensagem de e-mail duplicado ao campo de e-mail", async () => {
  vi.mocked(cadastrarCliente).mockRejectedValueOnce(new ErroCadastro(409));

  const usuario = userEvent.setup();
  render(<CadastroForm />);

  await preencherCadastro(usuario);
  await usuario.click(screen.getByRole("button", { name: "Enviar inscrição" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Este e-mail já está cadastrado.",
  );

  const campoEmail = screen.getByLabelText("E-mail");
  expect(campoEmail).toBeInvalid();
  expect(campoEmail).toHaveAccessibleDescription(
    "Este e-mail já está cadastrado.",
  );
});

it("mostra um erro geral e mantém os campos preenchidos quando a API falha", async () => {
  vi.mocked(cadastrarCliente).mockRejectedValueOnce(new Error("Falha de rede"));

  const usuario = userEvent.setup();
  render(<CadastroForm />);

  await preencherCadastro(usuario);
  await usuario.click(screen.getByRole("button", { name: "Enviar inscrição" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Não foi possível concluir o cadastro agora. Tente novamente.",
  );
  expect(screen.getByLabelText("Nome")).toHaveValue("Ana");
  expect(screen.getByLabelText("Sobrenome")).toHaveValue("Silva");
  expect(screen.getByLabelText("E-mail")).toHaveValue("ana@exemplo.com");
  expect(screen.getByLabelText("Senha")).toHaveValue("Senha123!");
  expect(screen.getByLabelText("Confirmar Senha")).toHaveValue("Senha123!");
});

it("bloqueia outro envio enquanto aguarda a resposta da API", async () => {
  // O ! informa ao TypeScript que a função será atribuída antes do uso.
  let concluirEnvio!: () => void;
  // A Promise fica pendente até chamar resolve, guardado em concluirEnvio.
  const envioPendente = new Promise<void>((resolve) => {
    concluirEnvio = resolve;
  });
  // Só a próxima chamada do mock espera a Promise antes de retornar sucesso.
  vi.mocked(cadastrarCliente).mockImplementationOnce(async () => {
    await envioPendente;
    return respostaSucesso;
  });

  const usuario = userEvent.setup();
  render(<CadastroForm />);

  await preencherCadastro(usuario);
  await usuario.click(screen.getByRole("button", { name: "Enviar inscrição" }));

  const botaoEnviando = screen.getByRole("button", { name: "Enviando..." });
  expect(botaoEnviando).toBeDisabled();
  await usuario.click(botaoEnviando);
  expect(cadastrarCliente).toHaveBeenCalledTimes(1);

  // Resolve a Promise e espera o React atualizar o botão.
  await act(async () => {
    concluirEnvio();
  });

  expect(
    screen.getByRole("button", { name: "Enviar inscrição" }),
  ).toBeEnabled();
  expect(cadastrarCliente).toHaveBeenCalledTimes(1);
});
