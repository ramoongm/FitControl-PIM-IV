
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";

import {
    ActivityIndicator,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
    obterTipoUsuario,
    obterToken,
} from "../services/auth";

import {
    listarAlunosAdmin,
} from "../services/admin-alunos";

import type {
    AlunoAdmin,
} from "../services/admin-alunos";

export default function AdminAlunosScreen() {
  const [alunos, setAlunos] = useState<AlunoAdmin[]>([]);
  const [pesquisa, setPesquisa] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState("");

  const [alunoSelecionado, setAlunoSelecionado] =
    useState<AlunoAdmin | null>(null);

  // ==========================================
  // VERIFICAR PERMISSÃO ADMINISTRATIVA
  // ==========================================
  async function verificarAcesso() {
    const token = await obterToken();

    const perfil = (
      (await obterTipoUsuario()) || ""
    )
      .trim()
      .toLowerCase();

    return (
      !!token &&
      (perfil === "admin" || perfil === "administrador")
    );
  }

  // ==========================================
  // CARREGAR ALUNOS DA API
  // ==========================================
  const carregarAlunos = useCallback(async () => {
    try {
      setErro("");

      const autorizado = await verificarAcesso();

      if (!autorizado) {
        router.replace("/");
        return;
      }

      const dados = await listarAlunosAdmin();

      setAlunos(dados);

      // Atualiza os detalhes se o aluno estiver selecionado.
      setAlunoSelecionado((atual) => {
        if (!atual) return null;

        return (
          dados.find(
            (aluno) => aluno.alunoId === atual.alunoId
          ) || null
        );
      });
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar os alunos."
      );
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  // ==========================================
  // ATUALIZAR AO ABRIR OU VOLTAR PARA A TELA
  // ==========================================
  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function iniciar() {
        setCarregando(true);
        setErro("");

        try {
          const autorizado = await verificarAcesso();

          if (!ativo) return;

          if (!autorizado) {
            router.replace("/");
            return;
          }

          const dados = await listarAlunosAdmin();

          if (!ativo) return;

          setAlunos(dados);

          setAlunoSelecionado((atual) => {
            if (!atual) return null;

            return (
              dados.find(
                (aluno) => aluno.alunoId === atual.alunoId
              ) || null
            );
          });
        } catch (error) {
          if (ativo) {
            setErro(
              error instanceof Error
                ? error.message
                : "Não foi possível carregar os alunos."
            );
          }
        } finally {
          if (ativo) {
            setCarregando(false);
          }
        }
      }

      iniciar();

      return () => {
        ativo = false;
      };
    }, [])
  );

  // ==========================================
  // PESQUISAR E ORDENAR ALUNOS
  // ==========================================
  const alunosFiltrados = useMemo(() => {
    const termo = pesquisa
      .trim()
      .toLocaleLowerCase("pt-BR");

    return [...alunos]
      .filter((aluno) => {
        if (!termo) return true;

        return (
          aluno.nome
            .toLocaleLowerCase("pt-BR")
            .includes(termo) ||
          (aluno.email || "")
            .toLocaleLowerCase("pt-BR")
            .includes(termo)
        );
      })
      .sort((a, b) =>
        a.nome.localeCompare(b.nome, "pt-BR")
      );
  }, [alunos, pesquisa]);

  // ==========================================
  // INDICADORES
  // ==========================================
  const total = alunos.length;

  const ativos = alunos.filter(
    (aluno) => aluno.ativo
  ).length;

  const inativos = total - ativos;

  // ==========================================
  // FORMATAR DATA
  // ==========================================
  function formatarData(data?: string | null) {
    if (!data) return "Não informada";

    const partes = data.slice(0, 10).split("-");

    if (partes.length !== 3) {
      return "Não informada";
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  // ==========================================
  // OCULTAR PARTE DO CPF
  // ==========================================
  function ocultarCpf(cpf?: string | null) {
    if (!cpf) return "Não informado";

    const numeros = cpf.replace(/\D/g, "");

    if (numeros.length !== 11) {
      return "CPF cadastrado";
    }

    return `***.${numeros.slice(3, 6)}.${numeros.slice(6, 9)}-**`;
  }

  // ==========================================
  // INICIAIS DO NOME
  // ==========================================
  function iniciais(nome: string) {
    const partes = nome.trim().split(/\s+/);

    const primeira = partes[0]?.[0] || "";

    const ultima =
      partes.length > 1
        ? partes[partes.length - 1]?.[0] || ""
        : "";

    return (primeira + ultima).toUpperCase();
  }

  // ==========================================
  // VOLTAR
  // ==========================================
  function voltar() {
    if (alunoSelecionado) {
      setAlunoSelecionado(null);
      return;
    }

    router.back();
  }

  // ==========================================
  // ATUALIZAR LISTA
  // ==========================================
  function atualizarLista() {
    if (atualizando || carregando) return;

    setAtualizando(true);
    carregarAlunos();
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "bottom"]}
    >
      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={atualizarLista}
            tintColor="#A855F7"
            colors={["#9333EA"]}
          />
        }
      >
        {/* BOTÃO VOLTAR */}
        <Pressable
          style={styles.voltar}
          onPress={voltar}
        >
          <Text style={styles.voltarTexto}>
            ← Voltar
          </Text>
        </Pressable>

        {alunoSelecionado ? (
          <>
            {/* ==================================
                DETALHES DO ALUNO
            ================================== */}
            <Text style={styles.titulo}>
              Dados do aluno
            </Text>

            <Text style={styles.subtitulo}>
              Informações cadastradas na academia.
            </Text>

            <View style={styles.cardRoxo}>
              <View style={styles.avatarGrande}>
                <Text style={styles.avatarTextoGrande}>
                  {iniciais(alunoSelecionado.nome)}
                </Text>
              </View>

              <Text style={styles.nomeDestaque}>
                {alunoSelecionado.nome}
              </Text>

              <Text style={styles.emailDestaque}>
                {alunoSelecionado.email || "Sem e-mail"}
              </Text>

              <View style={styles.statusDestaque}>
                <Text style={styles.statusDestaqueTexto}>
                  {alunoSelecionado.ativo
                    ? "● Cadastro ativo"
                    : "● Cadastro inativo"}
                </Text>
              </View>
            </View>

            <View style={styles.cardDetalhes}>
              <Text style={styles.tituloDetalhes}>
                Dados pessoais
              </Text>

              <Text style={styles.label}>
                Nome completo
              </Text>

              <Text style={styles.valor}>
                {alunoSelecionado.nome}
              </Text>

              <View style={styles.divisor} />

              <Text style={styles.label}>
                CPF
              </Text>

              <Text style={styles.valor}>
                {ocultarCpf(alunoSelecionado.cpf)}
              </Text>

              <View style={styles.divisor} />

              <Text style={styles.label}>
                Telefone
              </Text>

              <Text style={styles.valor}>
                {alunoSelecionado.telefone ||
                  "Não informado"}
              </Text>

              <View style={styles.divisor} />

              <Text style={styles.label}>
                Data de nascimento
              </Text>

              <Text style={styles.valor}>
                {formatarData(
                  alunoSelecionado.dataNascimento
                )}
              </Text>

              <View style={styles.divisor} />

              <Text style={styles.label}>
                E-mail
              </Text>

              <Text style={styles.valor}>
                {alunoSelecionado.email ||
                  "Não informado"}
              </Text>

              <View style={styles.divisor} />

              <Text style={styles.label}>
                Data de cadastro
              </Text>

              <Text style={styles.valor}>
                {formatarData(
                  alunoSelecionado.dataCadastro
                )}
              </Text>

              <View style={styles.divisor} />

              <Text style={styles.label}>
                Situação do cadastro
              </Text>

              <Text
                style={[
                  styles.valor,
                  alunoSelecionado.ativo
                    ? styles.ativo
                    : styles.inativo,
                ]}
              >
                {alunoSelecionado.ativo
                  ? "Ativo"
                  : "Inativo"}
              </Text>
            </View>
          </>
        ) : (
          <>
            {/* ==================================
                LISTA DE ALUNOS
            ================================== */}
            <Text style={styles.titulo}>
              Gerenciar Alunos
            </Text>

            <Text style={styles.subtitulo}>
              Consulte os alunos cadastrados no FitControl.
            </Text>

            {/* NOVO BOTÃO DE CADASTRO */}
            <Pressable
              style={styles.botaoNovoAluno}
              onPress={() =>
                router.push("/admin-cadastrar-aluno")
              }
            >
              <Text style={styles.botaoNovoAlunoTexto}>
                + Cadastrar aluno
              </Text>
            </Pressable>

            {/* INDICADORES */}
            <View style={styles.resumo}>
              <View style={styles.resumoCard}>
                <Text style={styles.resumoNumero}>
                  {total}
                </Text>

                <Text style={styles.resumoLabel}>
                  Total
                </Text>
              </View>

              <View style={styles.resumoCard}>
                <Text style={styles.resumoNumero}>
                  {ativos}
                </Text>

                <Text style={styles.resumoLabel}>
                  Ativos
                </Text>
              </View>

              <View style={styles.resumoCard}>
                <Text style={styles.resumoNumero}>
                  {inativos}
                </Text>

                <Text style={styles.resumoLabel}>
                  Inativos
                </Text>
              </View>
            </View>

            {/* PESQUISA */}
            <TextInput
              style={styles.pesquisa}
              placeholder="Pesquisar por nome ou e-mail"
              placeholderTextColor="#8B8498"
              value={pesquisa}
              onChangeText={setPesquisa}
              autoCapitalize="none"
              autoCorrect={false}
            />

            {/* CARREGAMENTO */}
            {carregando ? (
              <View style={styles.estado}>
                <ActivityIndicator
                  size="large"
                  color="#A855F7"
                />

                <Text style={styles.estadoTexto}>
                  Carregando alunos...
                </Text>
              </View>
            ) : erro ? (
              /* ERRO */
              <View style={styles.cardDetalhes}>
                <Text style={styles.tituloDetalhes}>
                  Erro ao consultar alunos
                </Text>

                <Text style={styles.mensagem}>
                  {erro}
                </Text>

                <Pressable
                  style={styles.botao}
                  onPress={() => {
                    setCarregando(true);
                    carregarAlunos();
                  }}
                >
                  <Text style={styles.botaoTexto}>
                    Tentar novamente
                  </Text>
                </Pressable>
              </View>
            ) : alunosFiltrados.length === 0 ? (
              /* LISTA VAZIA */
              <View style={styles.cardDetalhes}>
                <Text style={styles.mensagem}>
                  {pesquisa
                    ? "Nenhum aluno encontrado para esta pesquisa."
                    : "Nenhum aluno cadastrado."}
                </Text>
              </View>
            ) : (
              /* LISTAGEM */
              alunosFiltrados.map((aluno) => (
                <Pressable
                  key={aluno.alunoId}
                  style={styles.cardAluno}
                  onPress={() =>
                    setAlunoSelecionado(aluno)
                  }
                >
                  <View style={styles.avatar}>
                    <Text style={styles.avatarTexto}>
                      {iniciais(aluno.nome)}
                    </Text>
                  </View>

                  <View style={styles.infoAluno}>
                    <Text style={styles.nomeAluno}>
                      {aluno.nome}
                    </Text>

                    <Text style={styles.emailAluno}>
                      {aluno.email || "Sem e-mail"}
                    </Text>

                    <Text
                      style={[
                        styles.statusAluno,
                        aluno.ativo
                          ? styles.ativo
                          : styles.inativo,
                      ]}
                    >
                      {aluno.ativo
                        ? "● Ativo"
                        : "● Inativo"}
                    </Text>
                  </View>

                  <Text style={styles.seta}>
                    ›
                  </Text>
                </Pressable>
              ))
            )}
          </>
        )}

        {/* RODAPÉ */}
        <Text style={styles.rodape}>
          FitControl Admin • 2026
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#10091C",
  },

  conteudo: {
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 40,
  },

  voltar: {
    alignSelf: "flex-start",
    marginBottom: 25,
    paddingVertical: 6,
  },

  voltarTexto: {
    color: "#E9D5FF",
    fontSize: 15,
    fontWeight: "700",
  },

  titulo: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "800",
  },

  subtitulo: {
    color: "#B9A8CC",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 9,
    marginBottom: 25,
  },

  // BOTÃO CADASTRAR ALUNO
  botaoNovoAluno: {
    backgroundColor: "#9333EA",
    borderRadius: 13,
    paddingVertical: 17,
    alignItems: "center",
    marginBottom: 22,
  },

  botaoNovoAlunoTexto: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },

  // INDICADORES
  resumo: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 23,
  },

  resumoCard: {
    flex: 1,
    backgroundColor: "#7027B7",
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: "center",
  },

  resumoNumero: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "900",
  },

  resumoLabel: {
    color: "#E9D5FF",
    fontSize: 12,
    marginTop: 6,
  },

  // PESQUISA
  pesquisa: {
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    paddingHorizontal: 17,
    height: 54,
    color: "#21132F",
    fontSize: 14,
    marginBottom: 23,
  },

  estado: {
    alignItems: "center",
    paddingVertical: 45,
  },

  estadoTexto: {
    color: "#C4B5D6",
    marginTop: 14,
  },

  // CARTÃO DO ALUNO
  cardAluno: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#F3E8FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 13,
  },

  avatarTexto: {
    color: "#7027B7",
    fontSize: 17,
    fontWeight: "800",
  },

  infoAluno: {
    flex: 1,
  },

  nomeAluno: {
    color: "#21132F",
    fontSize: 15,
    fontWeight: "800",
  },

  emailAluno: {
    color: "#746B80",
    fontSize: 12,
    marginTop: 5,
  },

  statusAluno: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 8,
  },

  ativo: {
    color: "#15803D",
  },

  inativo: {
    color: "#B91C1C",
  },

  seta: {
    color: "#9333EA",
    fontSize: 27,
    marginLeft: 7,
  },

  // DETALHES DO ALUNO
  cardRoxo: {
    backgroundColor: "#7027B7",
    borderRadius: 22,
    padding: 25,
    alignItems: "center",
    marginBottom: 20,
  },

  avatarGrande: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "#F3E8FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  avatarTextoGrande: {
    color: "#7027B7",
    fontSize: 27,
    fontWeight: "900",
  },

  nomeDestaque: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800",
    textAlign: "center",
  },

  emailDestaque: {
    color: "#E9D5FF",
    fontSize: 14,
    marginTop: 9,
    textAlign: "center",
  },

  statusDestaque: {
    backgroundColor: "rgba(255,255,255,0.16)",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 9,
    marginTop: 18,
  },

  statusDestaqueTexto: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

  cardDetalhes: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
  },

  tituloDetalhes: {
    color: "#21132F",
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 20,
  },

  label: {
    color: "#746B80",
    fontSize: 13,
    marginBottom: 7,
  },

  valor: {
    color: "#21132F",
    fontSize: 16,
    fontWeight: "700",
  },

  divisor: {
    height: 1,
    backgroundColor: "#EEE7F5",
    marginVertical: 18,
  },

  mensagem: {
    color: "#746B80",
    fontSize: 14,
    lineHeight: 22,
  },

  botao: {
    backgroundColor: "#9333EA",
    borderRadius: 12,
    padding: 15,
    marginTop: 20,
    alignItems: "center",
  },

  botaoTexto: {
    color: "#FFFFFF",
    fontWeight: "800",
  },

  rodape: {
    color: "#A99BB9",
    fontSize: 12,
    textAlign: "center",
    marginTop: 35,
  },
});
