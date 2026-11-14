
import {
    obterAlunoId,
    obterToken,
} from "./auth";

// ENDEREÇO DA API FITCONTROL
const API_URL = "http://192.168.15.9:5300/api";

// DADOS RETORNADOS PELO BACKEND
export interface PresencaAluno {
  presencaId: number;
  alunoId: number;
  data: string;
  status: string;

  aluno: {
    alunoId: number;
    nome: string;
  } | null;
}

// CONSULTAR HISTÓRICO DE PRESENÇAS
export async function consultarMinhasPresencas():
  Promise<PresencaAluno[]> {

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
      `${API_URL}/Presencas/aluno/${alunoId}`,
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
      "Não foi possível conectar à API do FitControl. Verifique se o servidor está ligado e se o celular está na mesma rede."
    );
  }

  if (resposta.status === 401) {
    throw new Error(
      "Sua sessão expirou. Faça login novamente."
    );
  }

  if (resposta.status === 403) {
    throw new Error(
      "Você não tem permissão para consultar essas presenças."
    );
  }

  if (!resposta.ok) {
    throw new Error(
      `Não foi possível consultar as presenças. Erro ${resposta.status}.`
    );
  }

  const dados: unknown = await resposta.json();

  if (!Array.isArray(dados)) {
    throw new Error(
      "A API retornou um formato inesperado para as presenças."
    );
  }

  return dados as PresencaAluno[];
}
