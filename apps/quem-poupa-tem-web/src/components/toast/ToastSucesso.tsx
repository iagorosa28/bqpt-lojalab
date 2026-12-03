import "./toast-sucesso.css";

type ToastSucessoProps = {
  mensagem: string | null;
  aoFechar: () => void;
};

export function ToastSucesso({ mensagem, aoFechar }: ToastSucessoProps) {
  return (
    <div className={mensagem ? "toast-posicao toast-sucesso" : "toast-posicao"}>
      <p role="status">{mensagem}</p>

      {mensagem && (
        <button
          type="button"
          onClick={aoFechar}
          aria-label="Fechar confirmação"
        >
          x
        </button>
      )}
    </div>
  );
}
