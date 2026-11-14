
import { obterTipoUsuario, obterToken } from "./auth";

const API_URL = "http://192.168.15.9:5300/api";

// ==========================================
// ESTRUTURA DAS PRESENÇAS
// ==========================================
export interface PresencaAdmin {
  presencaId: number;
  alunoId: number;
  data: string;
  status: string;

  aluno: {
    alunoId: number;
    nome: string;
  } | null;
}

// ==========================================
// DADOS PARA REGISTRAR PRESENÇA
// ==========================================
export interface CadastroPresencaAdmin {
  alunoId: number;
  data?: string;
  status?: string;
}

// ==========================================
// VERIFICAR PERMISSÃO ADMINISTRATIVA
// ==========================================
async function obterTokenAdministrador(): Promise<string> {
  const token = await obterToken();

  const perfil = (
    (await obterTipoUsuario()) || ""
  ).trim().toLowerCase();

  if (!token) {
    throw new Error(
      "Sessão expirada. Faça login novamente."
    );
  }

  if (
    perfil !== "admin" &&
    perfil !== "administrador"
  ) {
    throw new Error(
      "Seu usuário não possui permissão administrativa."
    );
  }

  return token;
}

// ==========================================
// EXTRAIR MENSAGEM DE ERRO DA API
// ==========================================
async function obterMensagemErro(
  resposta: Response,
  mensagemPadrao: string
): Promise<string> {
  const conteudo: unknown = await resposta
    .json()
    .catch(() => null);

  if (
    conteudo &&
    typeof conteudo === "object"
  ) {
    const erro = conteudo as {
      erro?: string;
      mensagem?: string;
      title?: string;
    };

    return (
      erro.erro ||
      erro.mensagem ||
      erro.title ||
      mensagemPadrao
    );
  }

  return mensagemPadrao;
}

// ==========================================
// LISTAR TODAS AS PRESENÇAS
// ==========================================
export async function listarPresencasAdmin(): Promise<
  PresencaAdmin[]
> {
  const token = await obterTokenAdministrador();

  let resposta: Response;

  try {
    resposta = await fetch(`${API_URL}/Presencas`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Não foi possível conectar à API FitControl."
    );
  }

  if (resposta.status === 401) {
    throw new Error(
      "Sessão expirada. Faça login novamente."
    );
  }

  if (resposta.status === 403) {
    throw new Error(
      "Você não possui permissão para consultar presenças."
    );
  }

  if (!resposta.ok) {
    throw new Error(
      await obterMensagemErro(
        resposta,
        `Erro ao consultar presenças: ${resposta.status}.`
      )
    );
  }

  const dados: unknown = await resposta.json();

  if (!Array.isArray(dados)) {
    throw new Error(
      "A API retornou um formato inesperado."
    );
  }

  return dados as PresencaAdmin[];
}

// ==========================================
// REGISTRAR NOVA PRESENÇA
// ==========================================
export async function registrarPresencaAdmin(
  dados: CadastroPresencaAdmin
): Promise<number> {
  const token = await obterTokenAdministrador();

  if (
    !Number.isInteger(dados.alunoId) ||
    dados.alunoId <= 0
  ) {
    throw new Error("Selecione um aluno válido.");
  }

  let resposta: Response;

  try {
    resposta = await fetch(`${API_URL}/Presencas`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        alunoId: dados.alunoId,
        data: dados.data ?? new Date().toISOString(),
        status: dados.status ?? "Presente",
      }),
    });
  } catch {
    throw new Error(
      "Não foi possível conectar à API FitControl."
    );
  }

  if (resposta.status === 401) {
    throw new Error(
      "Sessão expirada. Faça login novamente."
    );
  }

  if (resposta.status === 403) {
    throw new Error(
      "Você não possui permissão para registrar presenças."
    );
  }

  if (!resposta.ok) {
    throw new Error(
      await obterMensagemErro(
        resposta,
        `Erro ao registrar presença: ${resposta.status}.`
      )
    );
  }

  const conteudo: unknown = await resposta
    .json()
    .catch(() => null);

  if (
    !conteudo ||
    typeof conteudo !== "object" ||
    !("presencaId" in conteudo) ||
    typeof conteudo.presencaId !== "number"
  ) {
    throw new Error(
      "A API não confirmou o ID da presença. Confira a listagem antes de tentar novamente."
    );
  }

  return conteudo.presencaId;
}
