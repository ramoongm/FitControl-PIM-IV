
import {
  obterAlunoId,
  obterTipoUsuario,
  obterToken,
} from "./auth";

const API_URL = "http://192.168.15.9:5300/api";

// Estrutura de uma matrícula retornada pela API
export interface MatriculaAluno {
  matriculaId: number;
  alunoId: number;
  planoId: number;
  dataInicio: string;
  dataFim: string | null;
  status: string;

  aluno: {
    alunoId: number;
    nome: string;
  } | null;

  plano: {
    planoId: number;
    nome: string;
    valor: number;
    duracaoMeses: number;
    ativo: boolean;
  } | null;
}

// Dados para cadastrar uma matrícula
export interface CadastroMatricula {
  alunoId: number;
  planoId: number;
}

// Verifica se o usuário possui acesso administrativo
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

// Extrai mensagens de erro da API
async function obterMensagemErro(
  resposta: Response,
  mensagemPadrao: string
): Promise<string> {
  const conteudo: unknown = await resposta
    .json()
    .catch(() => null);

  if (conteudo && typeof conteudo === "object") {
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

// ==================================================
// ÁREA DO ALUNO — MANTIDA
// ==================================================

export async function consultarMeuPlano(): Promise<MatriculaAluno | null> {
  const token = await obterToken();
  const alunoId = await obterAlunoId();

  if (!token || !alunoId) {
    throw new Error(
      "Sua sessão expirou. Faça login novamente."
    );
  }

  const resposta = await fetch(
    `${API_URL}/Matriculas/aluno/${alunoId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    }
  );

  if (resposta.status === 404) {
    return null;
  }

  if (resposta.status === 401) {
    throw new Error(
      "Sua sessão expirou. Faça login novamente."
    );
  }

  if (resposta.status === 403) {
    throw new Error(
      "Você não tem permissão para consultar esta matrícula."
    );
  }

  if (!resposta.ok) {
    throw new Error(
      "Não foi possível consultar seu plano."
    );
  }

  const dados: MatriculaAluno = await resposta.json();

  return dados;
}

// ==================================================
// ÁREA ADMINISTRATIVA — NOVAS FUNÇÕES
// ==================================================

// Listar todas as matrículas
export async function listarMatriculasAdmin(): Promise<MatriculaAluno[]> {
  const token = await obterTokenAdministrador();

  let resposta: Response;

  try {
    resposta = await fetch(
      `${API_URL}/Matriculas`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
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
      "Você não possui permissão para consultar matrículas."
    );
  }

  if (!resposta.ok) {
    const mensagem = await obterMensagemErro(
      resposta,
      `Erro ao consultar matrículas: ${resposta.status}.`
    );

    throw new Error(mensagem);
  }

  const dados: unknown = await resposta.json();

  if (!Array.isArray(dados)) {
    throw new Error(
      "A API retornou um formato inesperado."
    );
  }

  return dados as MatriculaAluno[];
}

// Cadastrar uma nova matrícula
export async function cadastrarMatriculaAdmin(
  dados: CadastroMatricula
): Promise<MatriculaAluno> {
  const token = await obterTokenAdministrador();

  if (
    !Number.isInteger(dados.alunoId) ||
    dados.alunoId <= 0
  ) {
    throw new Error("Selecione um aluno válido.");
  }

  if (
    !Number.isInteger(dados.planoId) ||
    dados.planoId <= 0
  ) {
    throw new Error("Selecione um plano válido.");
  }

  let resposta: Response;

  try {
    resposta = await fetch(
      `${API_URL}/Matriculas`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          alunoId: dados.alunoId,
          planoId: dados.planoId,
        }),
      }
    );
  } catch {
    throw new Error(
      "Não foi possível conectar à API. Confira a lista de matrículas antes de tentar novamente."
    );
  }

  if (resposta.status === 401) {
    throw new Error(
      "Sessão expirada. Faça login novamente."
    );
  }

  if (resposta.status === 403) {
    throw new Error(
      "Você não possui permissão para cadastrar matrículas."
    );
  }

  if (!resposta.ok) {
    const mensagem = await obterMensagemErro(
      resposta,
      `Erro ao cadastrar matrícula: ${resposta.status}.`
    );

    throw new Error(mensagem);
  }

  const conteudo: unknown = await resposta
    .json()
    .catch(() => null);

  if (
    !conteudo ||
    typeof conteudo !== "object" ||
    !("matriculaId" in conteudo)
  ) {
    throw new Error(
      "A API retornou um formato inesperado. Confira a lista de matrículas."
    );
  }

  return conteudo as MatriculaAluno;
}
