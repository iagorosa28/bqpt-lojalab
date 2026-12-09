import { createHash, randomBytes } from "crypto";

function gerarToken(): string {
  return randomBytes(32).toString("hex");
}

function hashearToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export { gerarToken, hashearToken };
