
import {
    obterTipoUsuario,
    obterToken,
} from "./auth";

const API_URL = "http://192.168.15.9:5300/api";

// ==========================================
// ESTRUTURA DOS PROFESSORES
// ==========================================
export interface ProfessorAdmin {
  professorId: number;
  usuarioId: number;
  nome: string;
  email: string | null;
  telefone: string | null;
  especialidade: string | null;
  ativo: boolean;
}

// ==========================================
// DADOS PARA CADASTRAR PROFESSOR
// ==========================================
export interface CadastroProfessorAdmin {
  nome: string;
  email: string;
  senha: string;
  telefone?: string;
  especialidade?: string;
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
      errors?: Record<string, string[]>;
    };

    if (erro.erro) {
      return erro.erro;
    }

    if (erro.mensagem) {
      return erro.mensagem;
    }

    if (erro.errors) {
      const mensagens = Object.values(
        erro.errors
      ).flat();

      if (mensagens.length > 0) {
        return mensagens.join("\n");
      }
    }

    if (erro.title) {
      return erro.title;
    }
  }

  return mensagemPadrao;
}

// ==========================================
// LISTAR PROFESSORES DO SQL SERVER
// GET /api/Professores
// ==========================================
export async function listarProfessoresAdmin(): Promise<
  ProfessorAdmin[]
> {
  const token = await obterTokenAdministrador();

  let resposta: Response;

  try {
    resposta = await fetch(
      `${API_URL}/Professores`,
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
      "Você não possui permissão para consultar professores."
    );
  }

  if (!resposta.ok) {
    const mensagem = await obterMensagemErro(
      resposta,
      `Erro ao consultar professores: ${resposta.status}.`
    );

    throw new Error(mensagem);
  }

  const dados: unknown = await resposta.json();

  if (!Array.isArray(dados)) {
    throw new Error(
      "A API retornou um formato inesperado."
    );
  }

  return dados as ProfessorAdmin[];
}

// ==========================================
// CONSULTAR PROFESSOR POR ID
// GET /api/Professores/{id}
// ==========================================
export async function consultarProfessorAdmin(
  professorId: number
): Promise<ProfessorAdmin> {
  const token = await obterTokenAdministrador();

  if (
    !Number.isInteger(professorId) ||
    professorId <= 0
  ) {
    throw new Error(
      "Identificador do professor inválido."
    );
  }

  let resposta: Response;

  try {
    resposta = await fetch(
      `${API_URL}/Professores/${professorId}`,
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
      "Você não possui permissão para consultar este professor."
    );
  }

  if (resposta.status === 404) {
    throw new Error(
      "Professor não encontrado."
    );
  }

  if (!resposta.ok) {
    const mensagem = await obterMensagemErro(
      resposta,
      `Erro ao consultar professor: ${resposta.status}.`
    );

    throw new Error(mensagem);
  }

  const dados: ProfessorAdmin =
    await resposta.json();

  return dados;
}

// ==========================================
// CADASTRAR PROFESSOR
// POST /api/Professores/cadastrar
// ==========================================
export async function cadastrarProfessorAdmin(
  dados: CadastroProfessorAdmin
): Promise<number> {
  const token = await obterTokenAdministrador();

  const nome = dados.nome.trim();
  const email = dados.email.trim().toLowerCase();
  const senha = dados.senha;

  // VALIDAR NOME
  if (!nome) {
    throw new Error(
      "Informe o nome do professor."
    );
  }

  // VALIDAR E-MAIL
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new Error(
      "Informe um e-mail válido."
    );
  }

  // VALIDAR SENHA
  if (senha.length < 8) {
    throw new Error(
      "A senha deve ter pelo menos 8 caracteres."
    );
  }

  let resposta: Response;

  try {
    resposta = await fetch(
      `${API_URL}/Professores/cadastrar`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nome,
          email,
          senha,
          telefone:
            dados.telefone?.trim() || null,
          especialidade:
            dados.especialidade?.trim() || null,
        }),
      }
    );
  } catch {
    throw new Error(
      "Não foi possível conectar à API. Confira a lista de professores antes de tentar novamente."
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
      "Você não possui permissão para cadastrar professores."
    );
  }

  // ERRO NO CADASTRO
  if (!resposta.ok) {
    const mensagem = await obterMensagemErro(
      resposta,
      `Erro ao cadastrar professor: ${resposta.status}.`
    );

    throw new Error(mensagem);
  }

  // RESPOSTA DA API
  const resultado: unknown = await resposta
    .json()
    .catch(() => null);

  if (
    !resultado ||
    typeof resultado !== "object" ||
    !("professorId" in resultado) ||
    typeof resultado.professorId !== "number"
  ) {
    throw new Error(
      "Cadastro realizado, mas a resposta foi inesperada. Confira a lista de professores."
    );
  }

  return resultado.professorId;
}
