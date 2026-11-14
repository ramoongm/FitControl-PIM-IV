
import {
    obterAlunoId,
    obterToken,
} from "./auth";

// ENDEREÇO DA API FITCONTROL
const API_URL = "http://192.168.15.9:5300/api";

// DADOS DO ALUNO RETORNADOS PELA API
export interface PerfilAluno {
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

// CONSULTAR O PERFIL DO ALUNO AUTENTICADO
export async function consultarMeuPerfil():
  Promise<PerfilAluno> {

  const token = await obterToken();
  const alunoId = await obterAlunoId();

  if (!token || !alunoId) {
    throw new Error(
      "Sessão inválida ou expirada. Faça login novamente."
    );
  }

  let resposta: Response;

  try {
    resposta = await fetch(
      `${API_URL}/Alunos/${alunoId}`,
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
      "Não foi possível conectar à API do FitControl. Verifique se o servidor está ligado e se o celular está na mesma rede Wi-Fi."
    );
  }

  if (resposta.status === 401) {
    throw new Error(
      "Sua sessão expirou. Faça login novamente."
    );
  }

  if (resposta.status === 403) {
    throw new Error(
      "Você não tem permissão para consultar este perfil."
    );
  }

  if (resposta.status === 404) {
    throw new Error(
      "Não encontramos seu cadastro de aluno."
    );
  }

  if (!resposta.ok) {
    throw new Error(
      `Não foi possível consultar seu perfil. Erro ${resposta.status}.`
    );
  }

  const dados: unknown = await resposta.json();

  if (
    !dados ||
    typeof dados !== "object" ||
    !("alunoId" in dados) ||
    !("nome" in dados)
  ) {
    throw new Error(
      "A API retornou um formato inesperado para o perfil."
    );
  }

  return dados as PerfilAluno;
}
