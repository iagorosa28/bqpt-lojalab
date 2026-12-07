import { DatabaseError } from "pg";
import { pool } from "../../db/pool.js";
import { ErroEmailDuplicado } from "./clientes.errors.js";
import type { DadosCliente } from "./clientes.types.js";

async function registrarCliente(dados: DadosCliente): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const resultadoCliente = await client.query<{ id: string }>(
      "INSERT INTO clientes (email, nome, sobrenome, senha_hash) VALUES ($1, $2, $3, $4) RETURNING id",
      [dados.email, dados.nome, dados.sobrenome, dados.senhaHash],
    );

    const clienteId = resultadoCliente.rows[0].id;

    await client.query("INSERT INTO contas (cliente_id) VALUES ($1)", [
      clienteId,
    ]);

    await client.query("COMMIT");
  } catch (erro) {
    await client.query("ROLLBACK");

    if (
      erro instanceof DatabaseError &&
      erro.code === "23505" && // identifica violação de unicidade.
      erro.constraint === "clientes_email_key"
    ) {
      throw new ErroEmailDuplicado();
    }

    throw erro;
  } finally {
    client.release();
  }
}

export { registrarCliente };
