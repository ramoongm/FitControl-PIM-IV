
import { obterTipoUsuario, obterToken } from "./auth";

const API_URL = "http://192.168.15.9:5300/api";

// ==========================================
// ESTRUTURA DOS TREINOS
// ==========================================
export interface TreinoAdmin {
  treinoId: number;
  alunoId: number;
  professorId: number;
  descricao: string;
  dataCriacao: string;
  ativo: boolean;

  aluno: {
    alunoId: number;
    nome: string;
  } | null;

  professor: {
    professorId: number;
    nome: string;
  } | null;
}

// ==========================================
// DADOS PARA CADASTRAR UMA FICHA
// ==========================================
export interface CadastroTreinoAdmin {
  alunoId: number;
  professorId: number;
  descricao: string;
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
// EXTRAIR MENSAGENS DE ERRO DA API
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
// LISTAR TODOS OS TREINOS
// ==========================================
export async function listarTreinosAdmin(): Promise<
  TreinoAdmin[]
> {
  const token = await obterTokenAdministrador();

  let resposta: Response;

  try {
    resposta = await fetch(`${API_URL}/Treinos`, {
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
      "Você não possui permissão para consultar os treinos."
    );
  }

  if (!resposta.ok) {
    const mensagem = await obterMensagemErro(
      resposta,
      `Erro ao consultar treinos: ${resposta.status}.`
    );

    throw new Error(mensagem);
  }

  const dados: unknown = await resposta.json();

  if (!Array.isArray(dados)) {
    throw new Error(
      "A API retornou um formato inesperado."
    );
  }

  return dados as TreinoAdmin[];
}

// ==========================================
// CADASTRAR NOVA FICHA DE TREINO
// ==========================================
export async function cadastrarTreinoAdmin(
  dados: CadastroTreinoAdmin
): Promise<number> {
  const token = await obterTokenAdministrador();

  // VALIDAR ALUNO
  if (
    !Number.isInteger(dados.alunoId) ||
    dados.alunoId <= 0
  ) {
    throw new Error(
      "Selecione um aluno válido."
    );
  }

  // VALIDAR PROFESSOR
  if (
    !Number.isInteger(dados.professorId) ||
    dados.professorId <= 0
  ) {
    throw new Error(
      "Selecione um professor válido."
    );
  }

  // VALIDAR DESCRIÇÃO
  if (
    typeof dados.descricao !== "string" ||
    !dados.descricao.trim()
  ) {
    throw new Error(
      "Informe a ficha de treino."
    );
  }

  let resposta: Response;

  try {
    resposta = await fetch(`${API_URL}/Treinos`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        alunoId: dados.alunoId,
        professorId: dados.professorId,
        descricao: dados.descricao.trim(),
      }),
    });
  } catch {
    throw new Error(
      "Não foi possível conectar à API FitControl. Confira a conexão antes de tentar novamente."
    );
  }

  // SESSÃO EXPIRADA
  if (resposta.status === 401) {
    throw new Error(
      "Sessão expirada. Faça login novamente."
    );
  }

  // SEM PERMISSÃO
  if (resposta.status === 403) {
    throw new Error(
      "Você não possui permissão para cadastrar treinos."
    );
  }

  // ERROS DE VALIDAÇÃO OU SERVIDOR
  if (!resposta.ok) {
    const mensagem = await obterMensagemErro(
      resposta,
      `Erro ao cadastrar treino: ${resposta.status}.`
    );

    throw new Error(mensagem);
  }

  // CONFIRMAR CADASTRO
  const conteudo: unknown = await resposta
    .json()
    .catch(() => null);

  if (
    !conteudo ||
    typeof conteudo !== "object" ||
    !("treinoId" in conteudo) ||
    typeof conteudo.treinoId !== "number"
  ) {
    throw new Error(
      "A API respondeu, mas não confirmou o ID do treino. Confira a lista antes de tentar novamente."
    );
  }

  return conteudo.treinoId;
}
