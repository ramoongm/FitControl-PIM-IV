
import * as SecureStore from "expo-secure-store";

const API_URL = "http://192.168.15.9:5300/api";

// Dados retornados pela API após o login
export interface LoginResponse {
  sucesso: boolean;
  mensagem: string;
  usuarioId: number | null;
  nome: string | null;
  email: string | null;
  tipoUsuario: string | null;
  alunoId: number | null;
  professorId: number | null;
  token: string | null;
  expiraEm: string | null;
}

// REALIZAR LOGIN
export async function realizarLogin(
  email: string,
  senha: string
): Promise<LoginResponse> {
  const response = await fetch(`${API_URL}/Auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      email: email.trim(),
      senha,
    }),
  });

  const dados: LoginResponse = await response.json();

  if (!response.ok || !dados.sucesso) {
    throw new Error(
      dados.mensagem || "Não foi possível realizar o login."
    );
  }

  if (
    !dados.token ||
    !dados.expiraEm ||
    Date.parse(dados.expiraEm) <= Date.now()
  ) {
    throw new Error(
      "A API retornou uma sessão inválida."
    );
  }

  // Limpa dados de sessões anteriores antes de salvar
  await encerrarSessao();

  // Salva o token JWT
  await SecureStore.setItemAsync(
    "fitcontrolToken",
    dados.token
  );

  // Salva a data de expiração
  await SecureStore.setItemAsync(
    "fitcontrolExpiraEm",
    dados.expiraEm
  );

  // Salva o identificador do usuário
  if (dados.usuarioId != null) {
    await SecureStore.setItemAsync(
      "fitcontrolUsuarioId",
      String(dados.usuarioId)
    );
  }

  // Salva o ID do aluno
  if (dados.alunoId != null) {
    await SecureStore.setItemAsync(
      "fitcontrolAlunoId",
      String(dados.alunoId)
    );
  }

  // Salva o ID do professor, quando existir
  if (dados.professorId != null) {
    await SecureStore.setItemAsync(
      "fitcontrolProfessorId",
      String(dados.professorId)
    );
  }

  // Salva o tipo de usuário
  if (dados.tipoUsuario) {
    await SecureStore.setItemAsync(
      "fitcontrolTipoUsuario",
      dados.tipoUsuario
    );
  }

  // Salva o nome para personalizar o aplicativo
  if (dados.nome) {
    await SecureStore.setItemAsync(
      "fitcontrolNome",
      dados.nome
    );
  }

  return dados;
}

// OBTER TOKEN JWT
export async function obterToken(): Promise<string | null> {
  const token = await SecureStore.getItemAsync(
    "fitcontrolToken"
  );

  const expiracao = await SecureStore.getItemAsync(
    "fitcontrolExpiraEm"
  );

  if (
    !token ||
    !expiracao ||
    !Number.isFinite(Date.parse(expiracao)) ||
    Date.parse(expiracao) <= Date.now()
  ) {
    await encerrarSessao();
    return null;
  }

  return token;
}

// OBTER ID DO ALUNO
export async function obterAlunoId(): Promise<number | null> {
  const valor = await SecureStore.getItemAsync(
    "fitcontrolAlunoId"
  );

  if (!valor) {
    return null;
  }

  const alunoId = Number(valor);

  if (!Number.isInteger(alunoId) || alunoId <= 0) {
    return null;
  }

  return alunoId;
}

// OBTER ID DO USUÁRIO
export async function obterUsuarioId(): Promise<number | null> {
  const valor = await SecureStore.getItemAsync(
    "fitcontrolUsuarioId"
  );

  if (!valor) {
    return null;
  }

  const usuarioId = Number(valor);

  return Number.isInteger(usuarioId) && usuarioId > 0
    ? usuarioId
    : null;
}

// OBTER NOME DO USUÁRIO
export async function obterNome(): Promise<string | null> {
  return SecureStore.getItemAsync("fitcontrolNome");
}

// OBTER PERFIL DO USUÁRIO
export async function obterTipoUsuario(): Promise<string | null> {
  return SecureStore.getItemAsync(
    "fitcontrolTipoUsuario"
  );
}

// VERIFICAR SE O ALUNO ESTÁ AUTENTICADO
export async function alunoEstaAutenticado(): Promise<boolean> {
  const token = await obterToken();

  if (!token) {
    return false;
  }

  const tipoUsuario = await obterTipoUsuario();
  const alunoId = await obterAlunoId();

  return (
    tipoUsuario?.trim().toLowerCase() === "aluno" &&
    alunoId !== null
  );
}

// ENCERRAR SESSÃO
export async function encerrarSessao(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync("fitcontrolToken"),
    SecureStore.deleteItemAsync("fitcontrolExpiraEm"),
    SecureStore.deleteItemAsync("fitcontrolUsuarioId"),
    SecureStore.deleteItemAsync("fitcontrolAlunoId"),
    SecureStore.deleteItemAsync("fitcontrolProfessorId"),
    SecureStore.deleteItemAsync("fitcontrolTipoUsuario"),
    SecureStore.deleteItemAsync("fitcontrolNome"),
  ]);
}
