
import { obterTipoUsuario, obterToken } from "./auth";

// ==========================================
// CONFIGURAÇÃO DA API
// ==========================================

const API_URL = "http://192.168.15.9:5300/api";

// ==========================================
// INTERFACE DOS ALUNOS
// ==========================================

export interface AlunoAdmin {
  alunoId: number;
  usuarioId: number;
  nome: string;
  cpf: string | null;
  telefone: string | null;
  dataNascimento: string | null;
  dataCadastro: string | null;
  ativo: boolean;
  email: string | null;
}

// ==========================================
// INTERFACE DO CADASTRO
// ==========================================

export interface CadastroNovoAluno {
  nome: string;
  cpf: string;
  email: string;
  telefone: string | null;
  dataNascimento: string;
  senha: string;
}

// ==========================================
// INTERFACE DO RESULTADO DO CADASTRO
// ==========================================

export interface ResultadoCadastroAluno {
  alunoId: number;
  mensagem: string;
}

// ==========================================
// VERIFICAR AUTENTICAÇÃO ADMINISTRATIVA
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
// LISTAR ALUNOS CADASTRADOS
// GET /api/Alunos
// ==========================================

export async function listarAlunosAdmin(): Promise<AlunoAdmin[]> {
  const token = await obterTokenAdministrador();

  let resposta: Response;

  try {
    resposta = await fetch(`${API_URL}/Alunos`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Não foi possível conectar à API. Verifique se o servidor está ligado e se o celular está conectado à mesma rede."
    );
  }

  if (resposta.status === 401) {
    throw new Error(
      "Sessão expirada. Faça login novamente."
    );
  }

  if (resposta.status === 403) {
    throw new Error(
      "A API não autorizou o acesso à lista de alunos."
    );
  }

  if (!resposta.ok) {
    throw new Error(
      `Erro ao consultar alunos: ${resposta.status}.`
    );
  }

  const dados: unknown = await resposta.json();

  if (!Array.isArray(dados)) {
    throw new Error(
      "A API retornou um formato inesperado para a lista de alunos."
    );
  }

  return dados as AlunoAdmin[];
}

// ==========================================
// CADASTRAR NOVO ALUNO
// POST /api/Alunos
// ==========================================

export async function cadastrarAlunoAdmin(
  dados: CadastroNovoAluno
): Promise<ResultadoCadastroAluno> {
  const token = await obterTokenAdministrador();

  let resposta: Response;

  try {
    resposta = await fetch(`${API_URL}/Alunos`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(dados),
    });
  } catch {
    throw new Error(
      "Não foi possível conectar à API. Verifique se o servidor está ligado e se o celular está conectado à mesma rede. Antes de tentar novamente, confira se o aluno já foi cadastrado."
    );
  }

  if (resposta.status === 401) {
    throw new Error(
      "Sessão expirada. Faça login novamente."
    );
  }

  if (resposta.status === 403) {
    throw new Error(
      "A API não autorizou o cadastro de alunos."
    );
  }

  const conteudo: unknown = await resposta
    .json()
    .catch(() => null);

  if (!resposta.ok) {
    let mensagem =
      `Erro ao cadastrar aluno: ${resposta.status}.`;

    if (
      conteudo &&
      typeof conteudo === "object"
    ) {
      const erro = conteudo as {
        mensagem?: string;
        title?: string;
        errors?: Record<string, string[]>;
      };

      if (erro.mensagem) {
        mensagem = erro.mensagem;
      } else if (erro.errors) {
        mensagem = Object.values(erro.errors)
          .flat()
          .join("\n");
      } else if (erro.title) {
        mensagem = erro.title;
      }
    }

    throw new Error(mensagem);
  }

  if (
    !conteudo ||
    typeof conteudo !== "object" ||
    !("alunoId" in conteudo) ||
    typeof conteudo.alunoId !== "number"
  ) {
    throw new Error(
      "A API respondeu à solicitação, mas retornou um formato inesperado. Consulte a lista de alunos antes de tentar novamente."
    );
  }

  const resultado = conteudo as ResultadoCadastroAluno;

  return {
    alunoId: resultado.alunoId,
    mensagem:
      resultado.mensagem ||
      "Aluno cadastrado com sucesso.",
  };
}
