
import { useCallback, useMemo, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    FlatList,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { router, useFocusEffect } from "expo-router";

import {
    listarPresencasAdmin,
    type PresencaAdmin,
} from "../services/admin-presencas";

import { obterTipoUsuario } from "../services/auth";

// ==========================================
// FORMATAR DATA
// ==========================================
function formatarData(data: string): string {
  if (!data) return "Não informada";

  const partes = data.slice(0, 10).split("-");

  if (partes.length !== 3) {
    return "Não informada";
  }

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// ==========================================
// TELA DE PRESENÇAS
// ==========================================
export default function AdminPresencasScreen() {
  const [presencas, setPresencas] = useState<PresencaAdmin[]>([]);
  const [pesquisa, setPesquisa] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState("");

  const carregarPresencas = useCallback(async (
    atualizar = false
  ) => {
    if (atualizar) {
      setAtualizando(true);
    } else {
      setCarregando(true);
    }

    setErro("");

    try {
      const perfil = (
        (await obterTipoUsuario()) || ""
      ).trim().toLowerCase();

      if (
        perfil !== "admin" &&
        perfil !== "administrador"
      ) {
        Alert.alert(
          "Acesso negado",
          "Esta área é exclusiva para administradores."
        );
        router.replace("/admin-dashboard");
        return;
      }

      const dados = await listarPresencasAdmin();
      setPresencas(dados);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar as presenças."
      );
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarPresencas();
    }, [carregarPresencas])
  );

  // ==========================================
  // FILTRAR PRESENÇAS
  // ==========================================
  const presencasFiltradas = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();

    if (!termo) return presencas;

    return presencas.filter((presenca) => {
      const nomeAluno =
        presenca.aluno?.nome?.toLowerCase() || "";

      const data = formatarData(presenca.data);

      const status =
        presenca.status?.toLowerCase() || "";

      return (
        nomeAluno.includes(termo) ||
        data.includes(termo) ||
        status.includes(termo) ||
        String(presenca.alunoId).includes(termo)
      );
    });
  }, [presencas, pesquisa]);

  const totalPresencas = presencas.length;

  const totalPresentes = presencas.filter(
    (item) =>
      item.status?.trim().toLowerCase() === "presente"
  ).length;

  // ==========================================
  // RENDERIZAR PRESENÇA
  // ==========================================
  function renderizarPresenca({
    item,
  }: {
    item: PresencaAdmin;
  }) {
    const presente =
      item.status?.trim().toLowerCase() === "presente";

    return (
      <View style={styles.card}>
        <View style={styles.cardTopo}>
          <View style={styles.alunoInfo}>
            <Text style={styles.nomeAluno}>
              {item.aluno?.nome || `Aluno #${item.alunoId}`}
            </Text>

            <Text style={styles.codigoAluno}>
              Código do aluno: {item.alunoId}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              presente
                ? styles.statusPresente
                : styles.statusOutro,
            ]}
          >
            <Text
              style={[
                styles.statusTexto,
                presente
                  ? styles.statusTextoPresente
                  : styles.statusTextoOutro,
              ]}
            >
              {item.status || "Não informado"}
            </Text>
          </View>
        </View>

        <View style={styles.divisor} />

        <Text style={styles.label}>
          Data da presença
        </Text>

        <Text style={styles.valor}>
          {formatarData(item.data)}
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
            Carregando presenças...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={presencasFiltradas}
        keyExtractor={(item) =>
          String(item.presencaId)
        }
        renderItem={renderizarPresenca}
        contentContainerStyle={styles.conteudo}
        refreshing={atualizando}
        onRefresh={() => carregarPresencas(true)}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <TouchableOpacity
              style={styles.voltar}
              onPress={() => router.back()}
            >
              <Text style={styles.voltarTexto}>
                ← Voltar
              </Text>
            </TouchableOpacity>

            <Text style={styles.titulo}>
              Presenças
            </Text>

            <Text style={styles.subtitulo}>
              Acompanhe a frequência dos alunos.
            </Text>

            <View style={styles.resumo}>
              <View style={styles.resumoCard}>
                <Text style={styles.resumoNumero}>
                  {totalPresencas}
                </Text>

                <Text style={styles.resumoLabel}>
                  Registros
                </Text>
              </View>

              <View style={styles.resumoCard}>
                <Text style={styles.resumoNumero}>
                  {totalPresentes}
                </Text>

                <Text style={styles.resumoLabel}>
                  Presentes
                </Text>
              </View>
            </View>

            <TextInput
              style={styles.inputPesquisa}
              placeholder="Pesquisar aluno, data ou status..."
              placeholderTextColor="#9F90B5"
              value={pesquisa}
              onChangeText={setPesquisa}
            />

            <TouchableOpacity
              style={styles.botaoNovo}
              onPress={() => {
            router.push("/admin-registrar-presenca");
         }}
>
  <          Text style={styles.botaoNovoTexto}>
                 + Registrar presença
            </Text>
            </TouchableOpacity>

            {erro ? (
              <View style={styles.cardErro}>
                <Text style={styles.erroTexto}>
                  {erro}
                </Text>

                <TouchableOpacity
                  onPress={() => carregarPresencas()}
                >
                  <Text style={styles.tentarNovamente}>
                    Tentar novamente
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}

            <Text style={styles.secaoTitulo}>
              Histórico de presenças
            </Text>
          </View>
        }
        ListEmptyComponent={
          !erro ? (
            <View style={styles.vazio}>
              <Text style={styles.vazioTexto}>
                {pesquisa.trim()
                  ? "Nenhuma presença encontrada para esta pesquisa."
                  : "Nenhuma presença registrada."}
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
    justifyContent: "center",
    alignItems: "center",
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
    gap: 12,
    marginBottom: 22,
  },
  resumoCard: {
    flex: 1,
    backgroundColor: "#281B3D",
    borderRadius: 14,
    padding: 18,
    alignItems: "center",
  },
  resumoNumero: {
    color: "#C084FC",
    fontSize: 28,
    fontWeight: "bold",
  },
  resumoLabel: {
    color: "#D8C7EA",
    fontSize: 13,
    marginTop: 6,
  },
  inputPesquisa: {
    backgroundColor: "#281B3D",
    borderRadius: 12,
    padding: 15,
    color: "#FFFFFF",
    fontSize: 14,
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
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  alunoInfo: {
    flex: 1,
  },
  nomeAluno: {
    color: "#21132F",
    fontSize: 16,
    fontWeight: "bold",
  },
  codigoAluno: {
    color: "#746B80",
    fontSize: 12,
    marginTop: 5,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },
  statusPresente: {
    backgroundColor: "#DCFCE7",
  },
  statusOutro: {
    backgroundColor: "#F3E8FF",
  },
  statusTexto: {
    fontSize: 12,
    fontWeight: "bold",
  },
  statusTextoPresente: {
    color: "#166534",
  },
  statusTextoOutro: {
    color: "#7027B7",
  },
  divisor: {
    height: 1,
    backgroundColor: "#EEE7F5",
    marginVertical: 15,
  },
  label: {
    color: "#746B80",
    fontSize: 13,
    marginBottom: 5,
  },
  valor: {
    color: "#21132F",
    fontSize: 15,
    fontWeight: "700",
  },
  cardErro: {
    backgroundColor: "#3B1D36",
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
  },
  erroTexto: {
    color: "#FCA5A5",
    fontSize: 14,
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
    fontSize: 14,
  },
});
