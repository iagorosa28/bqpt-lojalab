import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ToastSucesso } from "../../components/toast/ToastSucesso";

describe("ToastSucesso", () => {
  it("exibe a mensagem de sucesso", () => {
    render(
      <ToastSucesso
        mensagem="Cadastro realizado com sucesso."
        aoFechar={() => {}}
      />,
    );

    expect(
      screen.getByText("Cadastro realizado com sucesso."),
    ).toBeInTheDocument();
  });
});
