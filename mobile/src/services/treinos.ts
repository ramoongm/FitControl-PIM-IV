
import {
    obterAlunoId,
    obterToken,
} from "./auth";

const API_URL = "http://192.168.15.9:5300/api";

export interface TreinoAluno {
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

export async function consultarMeuTreino():
  Promise<TreinoAluno | null> {

  const token = await obterToken();
  const alunoId = await obterAlunoId();

  if (!token || !alunoId) {
    throw new Error(
      "Sua sessão expirou. Faça login novamente."
    );
  }

  let resposta: Response;

  try {
    resposta = await fetch(
      `${API_URL}/Treinos/aluno/${alunoId}`,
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
      "Não foi possível conectar à API. Verifique se o backend está ligado e se o celular está na mesma rede Wi-Fi."
    );
  }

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
      "Você não tem permissão para consultar este treino."
    );
  }

  if (!resposta.ok) {
    throw new Error(
      "Não foi possível consultar seu treino."
    );
  }

  const dados: TreinoAluno = await resposta.json();

  return dados;
}
