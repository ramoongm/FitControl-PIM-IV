
import {
    useCallback,
    useMemo,
    useState,
} from "react";

import {
    ActivityIndicator,
    FlatList,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import {
    router,
    useFocusEffect,
} from "expo-router";

import {
    listarProfessoresAdmin,
    type ProfessorAdmin,
} from "../services/admin-professores";

// ==========================================
// TELA ADMINISTRATIVA DE PROFESSORES
// ==========================================
export default function AdminProfessoresScreen() {
  const [professores, setProfessores] =
    useState<ProfessorAdmin[]>([]);

  const [pesquisa, setPesquisa] =
    useState("");

  const [carregando, setCarregando] =
    useState(true);

  const [atualizando, setAtualizando] =
    useState(false);

  const [erro, setErro] =
    useState("");

  // ==========================================
  // CARREGAR PROFESSORES
  // ==========================================
  const carregarProfessores = useCallback(
    async (atualizar = false) => {
      if (atualizar) {
        setAtualizando(true);
      } else {
        setCarregando(true);
      }

      setErro("");

      try {
        const dados =
          await listarProfessoresAdmin();

        setProfessores(dados);
      } catch (error) {
        setErro(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar os professores."
        );
      } finally {
        setCarregando(false);
        setAtualizando(false);
      }
    },
    []
  );

  // ==========================================
  // ATUALIZAR AO ABRIR A TELA
  // ==========================================
  useFocusEffect(
    useCallback(() => {
      carregarProfessores();
    }, [carregarProfessores])
  );

  // ==========================================
  // FILTRAR PROFESSORES
  // ==========================================
  const professoresFiltrados = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();

    if (!termo) return professores;

    return professores.filter((professor) => {
      const nome =
        professor.nome?.toLowerCase() || "";

      const email =
        professor.email?.toLowerCase() || "";

      const especialidade =
        professor.especialidade?.toLowerCase() || "";

      const telefone =
        professor.telefone || "";

      const status = professor.ativo
        ? "ativo"
        : "inativo";

      return (
        nome.includes(termo) ||
        email.includes(termo) ||
        especialidade.includes(termo) ||
        telefone.includes(termo) ||
        status.includes(termo)
      );
    });
  }, [professores, pesquisa]);

  // ==========================================
  // INDICADORES
  // ==========================================
  const totalProfessores = professores.length;

  const totalAtivos = professores.filter(
    (professor) => professor.ativo
  ).length;

  const totalInativos =
    totalProfessores - totalAtivos;

  // ==========================================
  // RENDERIZAR PROFESSOR
  // ==========================================
  function renderizarProfessor({
    item,
  }: {
    item: ProfessorAdmin;
  }) {
    return (
      <View style={styles.card}>
        <View style={styles.cardTopo}>
          <View style={styles.professorInfo}>
            <Text style={styles.nomeProfessor}>
              {item.nome}
            </Text>

            <Text style={styles.codigoProfessor}>
              Professor #{item.professorId}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              item.ativo
                ? styles.statusAtivo
                : styles.statusInativo,
            ]}
          >
            <Text
              style={[
                styles.statusTexto,
                item.ativo
                  ? styles.textoAtivo
                  : styles.textoInativo,
              ]}
            >
              {item.ativo ? "Ativo" : "Inativo"}
            </Text>
          </View>
        </View>

        <View style={styles.divisor} />

        <Text style={styles.label}>
          Especialidade
        </Text>

        <Text style={styles.detalhe}>
          {item.especialidade ||
            "Não informada"}
        </Text>

        <Text style={styles.label}>
          E-mail
        </Text>

        <Text style={styles.detalhe}>
          {item.email || "Não informado"}
        </Text>

        <Text style={styles.label}>
          Telefone
        </Text>

        <Text style={styles.detalhe}>
          {item.telefone || "Não informado"}
        </Text>
      </View>
    );
  }

  // ==========================================
  // CARREGAMENTO INICIAL
  // ==========================================
  if (carregando) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.carregamento}>
          <ActivityIndicator
            size="large"
            color="#A855F7"
          />

          <Text style={styles.carregamentoTexto}>
            Carregando professores...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // ==========================================
  // TELA PRINCIPAL
  // ==========================================
  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={professoresFiltrados}
        keyExtractor={(item) =>
          String(item.professorId)
        }
        renderItem={renderizarProfessor}
        contentContainerStyle={styles.conteudo}
        refreshing={atualizando}
        onRefresh={() =>
          carregarProfessores(true)
        }
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            {/* VOLTAR */}
            <Pressable
              style={styles.voltar}
              onPress={() => router.back()}
            >
              <Text style={styles.voltarTexto}>
                ← Voltar
              </Text>
            </Pressable>

            {/* TÍTULO */}
            <Text style={styles.titulo}>
              Professores
            </Text>

            <Text style={styles.subtitulo}>
              Gerencie os professores da academia.
            </Text>

            {/* INDICADORES */}
            <View style={styles.resumo}>
              <View style={styles.resumoCard}>
                <Text style={styles.resumoValor}>
                  {totalProfessores}
                </Text>

                <Text style={styles.resumoLabel}>
                  Total
                </Text>
              </View>

              <View style={styles.resumoCard}>
                <Text style={styles.resumoValor}>
                  {totalAtivos}
                </Text>

                <Text style={styles.resumoLabel}>
                  Ativos
                </Text>
              </View>

              <View style={styles.resumoCard}>
                <Text style={styles.resumoValor}>
                  {totalInativos}
                </Text>

                <Text style={styles.resumoLabel}>
                  Inativos
                </Text>
              </View>
            </View>

            {/* PESQUISA */}
            <TextInput
              style={styles.inputPesquisa}
              placeholder="Pesquisar professor..."
              placeholderTextColor="#9F90B5"
              value={pesquisa}
              onChangeText={setPesquisa}
            />

            {/* CADASTRAR */}
            <Pressable
              style={styles.botaoNovo}
              onPress={() =>
                router.push(
                  "/admin-cadastrar-professor"
                )
              }
            >
              <Text style={styles.botaoNovoTexto}>
                + Cadastrar professor
              </Text>
            </Pressable>

            {/* ERRO */}
            {erro ? (
              <View style={styles.cardErro}>
                <Text style={styles.erroTexto}>
                  {erro}
                </Text>

                <Pressable
                  onPress={() =>
                    carregarProfessores()
                  }
                >
                  <Text style={styles.tentarNovamente}>
                    Tentar novamente
                  </Text>
                </Pressable>
              </View>
            ) : null}

            <Text style={styles.secaoTitulo}>
              Professores cadastrados
            </Text>
          </View>
        }
        ListEmptyComponent={
          !erro ? (
            <View style={styles.vazio}>
              <Text style={styles.vazioTexto}>
                {pesquisa.trim()
                  ? "Nenhum professor encontrado."
                  : "Nenhum professor cadastrado."}
              </Text>
            </View>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}

// ==========================================
// ESTILOS
// ==========================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#10091C",
  },

  conteudo: {
    padding: 20,
    paddingBottom: 45,
  },

  carregamento: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  carregamentoTexto: {
    color: "#C4B5D6",
    marginTop: 15,
  },

  voltar: {
    marginTop: 15,
    marginBottom: 20,
  },

  voltarTexto: {
    color: "#C084FC",
    fontSize: 16,
    fontWeight: "600",
  },

  titulo: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
  },

  subtitulo: {
    color: "#B9A9CD",
    fontSize: 14,
    marginTop: 8,
    marginBottom: 24,
  },

  resumo: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },

  resumoCard: {
    flex: 1,
    backgroundColor: "#281B3D",
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
  },

  resumoValor: {
    color: "#C084FC",
    fontSize: 22,
    fontWeight: "bold",
  },

  resumoLabel: {
    color: "#D8C7EA",
    fontSize: 12,
    marginTop: 7,
  },

  inputPesquisa: {
    backgroundColor: "#281B3D",
    borderRadius: 12,
    padding: 15,
    color: "#FFFFFF",
    marginBottom: 15,
  },

  botaoNovo: {
    backgroundColor: "#7944D9",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 25,
  },

  botaoNovoTexto: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },

  secaoTitulo: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 15,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 18,
    marginBottom: 13,
  },

  cardTopo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },

  professorInfo: {
    flex: 1,
  },

  nomeProfessor: {
    color: "#21132F",
    fontSize: 16,
    fontWeight: "bold",
  },

  codigoProfessor: {
    color: "#746B80",
    fontSize: 12,
    marginTop: 5,
  },

  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },

  statusAtivo: {
    backgroundColor: "#DCFCE7",
  },

  statusInativo: {
    backgroundColor: "#FEE2E2",
  },

  statusTexto: {
    fontSize: 12,
    fontWeight: "bold",
  },

  textoAtivo: {
    color: "#166534",
  },

  textoInativo: {
    color: "#991B1B",
  },

  divisor: {
    height: 1,
    backgroundColor: "#EEE7F5",
    marginVertical: 15,
  },

  label: {
    color: "#746B80",
    fontSize: 12,
    marginTop: 12,
    marginBottom: 4,
  },

  detalhe: {
    color: "#21132F",
    fontSize: 14,
    fontWeight: "600",
  },

  cardErro: {
    backgroundColor: "#3B1D36",
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
  },

  erroTexto: {
    color: "#FCA5A5",
  },

  tentarNovamente: {
    color: "#E9D5FF",
    fontWeight: "bold",
    marginTop: 12,
  },

  vazio: {
    paddingVertical: 35,
    alignItems: "center",
  },

  vazioTexto: {
    color: "#B9A9CD",
    textAlign: "center",
  },
});
