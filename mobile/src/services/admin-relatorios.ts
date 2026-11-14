
import {
    obterTipoUsuario,
    obterToken,
} from "./auth";

const API_URL = "http://192.168.15.9:5300/api";

// ==========================================
// ESTRUTURA DO RELATÓRIO GERAL
// ==========================================
export interface RelatorioGeralAdmin {
  alunos: {
    total: number;
  };

  professores: {
    total: number;
    ativos: number;
    inativos: number;
  };

  matriculas: {
    total: number;
    ativas: number;
    inativas: number;
  };

  planos: {
    total: number;
  };

  pagamentos: {
    total: number;
    pagos: number;
    pendentes: number;
    atrasados: number;
    valorRecebido: number;
    valorPendente: number;
    valorAtrasado: number;
  };
}

// ==========================================
// VERIFICAR PERMISSÃO ADMINISTRATIVA
// ==========================================
async function obterTokenAdministrador(): Promise<string> {
  const token = await obterToken();

  const perfil = (
    (await obterTipoUsuario()) || ""
  )
    .trim()
    .toLowerCase();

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
// CONSULTAR RELATÓRIO GERAL
// GET /api/Relatorios/geral
// ==========================================
export async function consultarRelatorioGeralAdmin():
  Promise<RelatorioGeralAdmin> {
  const token = await obterTokenAdministrador();

  let resposta: Response;

  try {
    resposta = await fetch(
      `${API_URL}/Relatorios/geral`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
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
      "Você não possui permissão para consultar relatórios."
    );
  }

  if (!resposta.ok) {
    throw new Error(
      `Erro ao consultar relatórios: ${resposta.status}.`
    );
  }

  const dados: unknown = await resposta.json();

  if (
    !dados ||
    typeof dados !== "object" ||
    !("alunos" in dados) ||
    !("professores" in dados) ||
    !("matriculas" in dados) ||
    !("pagamentos" in dados)
  ) {
    throw new Error(
      "A API retornou um formato inesperado."
    );
  }

  return dados as RelatorioGeralAdmin;
}
