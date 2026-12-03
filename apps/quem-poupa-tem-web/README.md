# Frontend do Banco Quem Poupa Tem

Interface em React, Vite e TypeScript para cadastrar clientes e abrir contas
fictícias no Banco Quem Poupa Tem. A página consulta a disponibilidade da API e
mostra a confirmação do cadastro em um toast e abaixo do formulário.

## Execução local

Instale as dependências conforme o [README principal](../../README.md#instalação)
e prepare o PostgreSQL e o ambiente conforme o [README da API](../quem-poupa-tem-api/README.md).
A API precisa acessar o banco para iniciar.

Na raiz do monorepo, use dois terminais:

```powershell
pnpm --filter quem-poupa-tem-api dev
```

```powershell
pnpm --filter quem-poupa-tem-web dev
```

Abra o endereço informado pelo Vite, normalmente
[http://localhost:5173](http://localhost:5173). A porta pode mudar se estiver
ocupada. Use `Ctrl+C` para encerrar cada processo.

O proxy em `vite.config.ts` encaminha `/api/health` e `/api/clientes` para
`/health` e `/clientes` na API em `http://localhost:3000`. Esse encaminhamento
funciona apenas durante o desenvolvimento. Para publicar, configure `/api` no
servidor.

## Scripts e verificações

Na pasta `apps/quem-poupa-tem-web`:

| Comando               | Finalidade                                 |
| --------------------- | ------------------------------------------ |
| `pnpm run dev`        | Iniciar o servidor Vite.                   |
| `pnpm run lint`       | Verificar o código com ESLint.             |
| `pnpm run test`       | Executar os testes automatizados.          |
| `pnpm run test:watch` | Reexecutar os testes ao salvar alterações. |
| `pnpm run build`      | Verificar tipos e gerar `dist`.            |
| `pnpm run preview`    | Conferir localmente o build existente.     |

Para conferir a formatação a partir desta pasta, use `pnpm -w run format:check`.

Os testes usam Vitest e React Testing Library com as dependências externas
simuladas. A API e o PostgreSQL podem ficar desligados durante a execução.
Para validar a integração manualmente, suba os dois serviços e confira o cadastro
no navegador com dados fictícios.

## Estrutura

- `src/App.tsx` mostra o estado da API e o formulário.
- `src/features/cadastro` contém o formulário e seus estilos.
- `src/components/toast` contém o toast de sucesso reutilizável.
- `src/services` reúne as chamadas HTTP.
- `src/test` contém a configuração e os testes do frontend.
