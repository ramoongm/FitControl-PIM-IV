
import { obterTipoUsuario, obterToken } from "./auth";

const API_URL = "http://192.168.15.9:5300/api";

// Estrutura dos planos retornados pela API
export interface PlanoAdmin {
  planoId: number;
  nome: string;
  duracaoMeses: number;
  valor: number;
  ativo: boolean;
}

// Dados necessários para cadastrar um plano
export interface CadastroPlano {
  nome: string;
  duracaoMeses: number;
  valor: number;
}

// Dados necessários para atualizar um plano
export interface AtualizacaoPlano {
  planoId: number;
  nome: string;
  duracaoMeses: number;
  valor: number;
  ativo: boolean;
}

// Verifica se o usuário é administrador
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

  if (perfil !== "admin" && perfil !== "administrador") {
    throw new Error(
      "Seu usuário não possui permissão administrativa."
    );
  }

  return token;
}

// Extrai mensagens de erro retornadas pela API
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

// Lista os planos cadastrados no SQL Server
export async function listarPlanosAdmin(): Promise<PlanoAdmin[]> {
  const token = await obterTokenAdministrador();

  let resposta: Response;

  try {
    resposta = await fetch(`${API_URL}/Planos`, {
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
      "Você não possui permissão para consultar os planos."
    );
  }

  if (!resposta.ok) {
    throw new Error(
      `Erro ao consultar planos: ${resposta.status}.`
    );
  }

  const dados: unknown = await resposta.json();

  if (!Array.isArray(dados)) {
    throw new Error(
      "A API retornou um formato inesperado."
    );
  }

  return dados as PlanoAdmin[];
}

// Cadastra um novo plano
export async function cadastrarPlanoAdmin(
  dados: CadastroPlano
): Promise<PlanoAdmin> {
  const token = await obterTokenAdministrador();

  let resposta: Response;

  try {
    resposta = await fetch(`${API_URL}/Planos`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        nome: dados.nome.trim(),
        duracaoMeses: dados.duracaoMeses,
        valor: dados.valor,
        ativo: true,
      }),
    });
  } catch {
    throw new Error(
      "Não foi possível conectar à API. Confira a lista antes de tentar novamente."
    );
  }

  if (resposta.status === 401) {
    throw new Error(
      "Sessão expirada. Faça login novamente."
    );
  }

  if (resposta.status === 403) {
    throw new Error(
      "Você não possui permissão para cadastrar planos."
    );
  }

  if (!resposta.ok) {
    const mensagem = await obterMensagemErro(
      resposta,
      `Erro ao cadastrar plano: ${resposta.status}.`
    );

    throw new Error(mensagem);
  }

  const conteudo: unknown = await resposta
    .json()
    .catch(() => null);

  if (
    !conteudo ||
    typeof conteudo !== "object" ||
    !("planoId" in conteudo)
  ) {
    throw new Error(
      "A API retornou um formato inesperado. Confira a lista de planos."
    );
  }

  return conteudo as PlanoAdmin;
}

// Atualiza um plano existente no SQL Server
export async function atualizarPlanoAdmin(
  dados: AtualizacaoPlano
): Promise<void> {
  const token = await obterTokenAdministrador();

  if (
    !Number.isInteger(dados.planoId) ||
    dados.planoId <= 0
  ) {
    throw new Error("O ID do plano é inválido.");
  }

  if (!dados.nome.trim()) {
    throw new Error("O nome do plano é obrigatório.");
  }

  if (
    !Number.isInteger(dados.duracaoMeses) ||
    dados.duracaoMeses <= 0
  ) {
    throw new Error(
      "A duração do plano deve ser de pelo menos 1 mês."
    );
  }

  if (
    !Number.isFinite(dados.valor) ||
    dados.valor <= 0
  ) {
    throw new Error(
      "O valor do plano deve ser maior que zero."
    );
  }

  let resposta: Response;

  try {
    resposta = await fetch(
      `${API_URL}/Planos/${dados.planoId}`,
      {
        method: "PUT",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          planoId: dados.planoId,
          nome: dados.nome.trim(),
          duracaoMeses: dados.duracaoMeses,
          valor: dados.valor,
          ativo: dados.ativo,
        }),
      }
    );
  } catch {
    throw new Error(
      "Não foi possível conectar à API. Confira os dados do plano antes de tentar novamente."
    );
  }

  if (resposta.status === 401) {
    throw new Error(
      "Sessão expirada. Faça login novamente."
    );
  }

  if (resposta.status === 403) {
    throw new Error(
      "Você não possui permissão para editar planos."
    );
  }

  if (resposta.status === 404) {
    throw new Error(
      "Plano não encontrado. Ele pode ter sido removido."
    );
  }

  if (!resposta.ok) {
    const mensagem = await obterMensagemErro(
      resposta,
      `Erro ao atualizar plano: ${resposta.status}.`
    );

    throw new Error(mensagem);
  }

  // A API retorna HTTP 204 quando a edição é concluída.
}
