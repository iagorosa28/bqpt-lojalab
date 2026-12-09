import { pool } from "../../db/pool.js";
import type {
  DadosParaCriarSessao,
  DadosDaConsultaSessao,
} from "./auth.types.js";

async function criarSessao(dados: DadosParaCriarSessao): Promise<void> {
  await pool.query(
    `INSERT INTO sessoes (
      cliente_id, token_hash, csrf_token, expira_em
    ) VALUES ($1, $2, $3, NOW() + INTERVAL '4 hours')`,
    [dados.cliente_id, dados.token_hash, dados.csrf_token],
  );
}

async function consultarSessao(
  tokenHash: string,
): Promise<DadosDaConsultaSessao | null> {
  const resultado = await pool.query<DadosDaConsultaSessao>(
    `SELECT cliente_id, csrf_token
    FROM sessoes
    WHERE token_hash = $1
      AND NOW() < expira_em
      AND NOW() < ultima_atividade_em + INTERVAL '15 minutes'`,
    [tokenHash],
  );

  return resultado.rows[0] ?? null;
}

async function renovarSessao(tokenHash: string): Promise<boolean> {
  const resultado = await pool.query(
    `UPDATE sessoes
    SET ultima_atividade_em = NOW()
    WHERE token_hash = $1
      AND NOW() < expira_em
      AND NOW() < ultima_atividade_em + INTERVAL '15 minutes'`,
    [tokenHash],
  );

  return resultado.rowCount === 1;
}

async function revogarSessao(tokenHash: string): Promise<void> {
  await pool.query(
    `DELETE FROM sessoes
    WHERE token_hash = $1`,
    [tokenHash],
  );
}

export { criarSessao, consultarSessao, renovarSessao, revogarSessao };
