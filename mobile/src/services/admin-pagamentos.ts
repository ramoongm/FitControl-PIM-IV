
import {
    obterTipoUsuario,
    obterToken,
} from "./auth";

const API_URL = "http://192.168.15.9:5300/api";

// ==========================================
// STATUS DO PAGAMENTO
// ==========================================
export type StatusPagamento =
  | "Pago"
  | "Pendente"
  | "Atrasado";

// ==========================================
// ESTRUTURA DO PAGAMENTO
// ==========================================
export interface PagamentoAdmin {
  pagamentoId: number;
  matriculaId: number;
  valor: number;
  dataPagamento: string | null;
  mesReferencia: string;
  status: StatusPagamento;
  metodoPagamento: string | null;

  aluno: {
    alunoId: number;
    nome: string;
  } | null;

  matricula: {
    matriculaId: number;
    alunoId: number;
    planoId: number;
    status: string;
  } | null;
}

// ==========================================
// DADOS PARA CADASTRAR PAGAMENTO
// ==========================================
export interface CadastroPagamentoAdmin {
  matriculaId: number;
  valor: number;
  mesReferencia: string;
  status: StatusPagamento;
  metodoPagamento?: string;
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
// OBTER MENSAGEM DE ERRO DA API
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
// EXECUTAR REQUISIÇÃO AUTENTICADA
// ==========================================
async function requisicaoAdmin(
  caminho: string,
  opcoes: RequestInit = {}
): Promise<Response> {
  const token = await obterTokenAdministrador();

  try {
    const resposta = await fetch(
      `${API_URL}${caminho}`,
      {
        ...opcoes,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...opcoes.headers,
        },
      }
    );

    if (resposta.status === 401) {
      throw new Error(
        "Sessão expirada. Faça login novamente."
      );
    }

    if (resposta.status === 403) {
      throw new Error(
        "Você não possui permissão para acessar pagamentos."
      );
    }

    if (!resposta.ok) {
      throw new Error(
        await obterMensagemErro(
          resposta,
          `Erro na operação: ${resposta.status}.`
        )
      );
    }

    return resposta;
  } catch (error) {
    if (error instanceof Error) {
      if (
        error.message === "Network request failed" ||
        error.message === "Failed to fetch"
      ) {
        throw new Error(
          "Não foi possível conectar à API FitControl."
        );
      }

      throw error;
    }

    throw new Error(
      "Não foi possível realizar a operação."
    );
  }
}

// ==========================================
// LISTAR TODOS OS PAGAMENTOS
// ==========================================
export async function listarPagamentosAdmin(): Promise<
  PagamentoAdmin[]
> {
  const resposta = await requisicaoAdmin(
    "/Pagamentos",
    {
      method: "GET",
    }
  );

  const dados: unknown = await resposta.json();

  if (!Array.isArray(dados)) {
    throw new Error(
      "A API retornou um formato inesperado."
    );
  }

  return dados as PagamentoAdmin[];
}

// ==========================================
// CADASTRAR PAGAMENTO
// ==========================================
export async function cadastrarPagamentoAdmin(
  dados: CadastroPagamentoAdmin
): Promise<number> {
  if (
    !Number.isInteger(dados.matriculaId) ||
    dados.matriculaId <= 0
  ) {
    throw new Error(
      "Selecione uma matrícula válida."
    );
  }

  if (
    !Number.isFinite(dados.valor) ||
    dados.valor <= 0
  ) {
    throw new Error(
      "Informe um valor maior que zero."
    );
  }

  if (
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(
      dados.mesReferencia
    )
  ) {
    throw new Error(
      "Informe o mês no formato AAAA-MM."
    );
  }

  if (
    !["Pago", "Pendente", "Atrasado"].includes(
      dados.status
    )
  ) {
    throw new Error(
      "Selecione um status válido."
    );
  }

  if (
    dados.status === "Pago" &&
    !dados.metodoPagamento?.trim()
  ) {
    throw new Error(
      "Informe o método de pagamento."
    );
  }

  const resposta = await requisicaoAdmin(
    "/Pagamentos",
    {
      method: "POST",
      body: JSON.stringify({
        matriculaId: dados.matriculaId,
        valor: dados.valor,
        mesReferencia: dados.mesReferencia,
        status: dados.status,
        metodoPagamento:
          dados.status === "Pago"
            ? dados.metodoPagamento?.trim()
            : "",
      }),
    }
  );

  const resultado: unknown = await resposta.json();

  if (
    !resultado ||
    typeof resultado !== "object" ||
    !("pagamentoId" in resultado) ||
    typeof resultado.pagamentoId !== "number"
  ) {
    throw new Error(
      "A API não confirmou o cadastro. Confira a listagem antes de tentar novamente."
    );
  }

  return resultado.pagamentoId;
}

// ==========================================
// QUITAR PAGAMENTO
// ==========================================
export async function quitarPagamentoAdmin(
  pagamentoId: number,
  metodoPagamento: string
): Promise<void> {
  if (
    !Number.isInteger(pagamentoId) ||
    pagamentoId <= 0
  ) {
    throw new Error(
      "Pagamento inválido."
    );
  }

  if (!metodoPagamento.trim()) {
    throw new Error(
      "Informe o método de pagamento."
    );
  }

  await requisicaoAdmin(
    `/Pagamentos/${pagamentoId}/quitar`,
    {
      method: "PUT",
      body: JSON.stringify({
        metodoPagamento: metodoPagamento.trim(),
      }),
    }
  );
}
