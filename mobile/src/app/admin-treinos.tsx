
import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { useFocusEffect, useRouter } from "expo-router";

import {
    listarTreinosAdmin,
    type TreinoAdmin,
} from "../services/admin-treinos";

import { obterTipoUsuario } from "../services/auth";

import {
    interpretarFicha,
} from "../services/formatar-ficha-treino";

// ==========================================
// COMPONENTE DE EXIBIÇÃO DA FICHA
// ==========================================
function ConteudoFicha({ descricao }: { descricao: string }) {
  const { ficha, texto } = interpretarFicha(descricao);

  if (!ficha) {
    return (
      <Text style={styles.descricao}>
        {texto || "Sem descrição"}
      </Text>
    );
  }

  return (
    <View>
      {ficha.nome ? (
        <Text style={styles.nomeFicha}>
          {ficha.nome}
        </Text>
      ) : null}

      {ficha.foco ? (
        <Text style={styles.detalheFicha}>
          Foco: {ficha.foco}
        </Text>
      ) : null}

      {ficha.duracao ? (
        <Text style={styles.detalheFicha}>
          Duração: {ficha.duracao}
        </Text>
      ) : null}

      <Text style={styles.tituloExercicios}>
        Exercícios
      </Text>

      {ficha.exercicios?.length ? (
        ficha.exercicios.map((exercicio, index) => (
          <View
            key={`${index}-${exercicio.nome}`}
            style={styles.cardExercicio}
          >
            <Text style={styles.nomeExercicio}>
              {index + 1}. {exercicio.nome}
            </Text>

            <Text style={styles.seriesExercicio}>
              {exercicio.series ?? "-"} séries
              {" × "}
              {exercicio.repeticoes ?? "-"} repetições
            </Text>

            {exercicio.observacao ? (
              <Text style={styles.observacaoExercicio}>
                {exercicio.observacao}
              </Text>
            ) : null}
          </View>
        ))
      ) : (
        <Text style={styles.descricao}>
          Nenhum exercício informado.
        </Text>
      )}

      {ficha.observacoes ? (
        <View style={styles.observacoesGerais}>
          <Text style={styles.observacoesTitulo}>
            Observações gerais
          </Text>

          <Text style={styles.descricao}>
            {ficha.observacoes}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

// ==========================================
// TELA ADMINISTRATIVA DE TREINOS
// ==========================================
export default function AdminTreinos() {
  const router = useRouter();

  const [treinos, setTreinos] = useState<TreinoAdmin[]>([]);
  const [pesquisa, setPesquisa] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);

  const carregarTreinos = useCallback(async () => {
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

      const dados = await listarTreinosAdmin();
      setTreinos(dados);
    } catch (erro) {
      Alert.alert(
        "Erro ao carregar treinos",
        erro instanceof Error
          ? erro.message
          : "Não foi possível consultar os treinos."
      );
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      setCarregando(true);
      carregarTreinos();
    }, [carregarTreinos])
  );

  const atualizarLista = () => {
    setAtualizando(true);
    carregarTreinos();
  };

  // ==========================================
  // PESQUISA
  // ==========================================
  const treinosFiltrados = treinos.filter((treino) => {
    const termo = pesquisa.toLowerCase().trim();

    return (
      (treino.aluno?.nome || "")
        .toLowerCase()
        .includes(termo) ||
      (treino.professor?.nome || "")
        .toLowerCase()
        .includes(termo) ||
      (treino.descricao || "")
        .toLowerCase()
        .includes(termo)
    );
  });

  // ==========================================
  // INDICADORES
  // ==========================================
  const totalTreinos = treinos.length;

  const treinosAtivos = treinos.filter(
    (treino) => treino.ativo
  ).length;

  const treinosInativos = treinos.filter(
    (treino) => !treino.ativo
  ).length;

  // ==========================================
  // FORMATAR DATA
  // ==========================================
  const formatarData = (data: string) => {
    if (!data) return "Não informada";

    const partes = data.substring(0, 10).split("-");

    if (partes.length !== 3) {
      return data;
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };

  // ==========================================
  // CARD DE TREINO
  // ==========================================
  const renderizarTreino = ({
    item,
  }: {
    item: TreinoAdmin;
  }) => (
    <View style={styles.card}>
      <View style={styles.cardTopo}>
        <Text style={styles.nomeAluno}>
          {item.aluno?.nome ||
            `Aluno #${item.alunoId}`}
        </Text>

        <View
          style={[
            styles.status,
            item.ativo
              ? styles.statusAtivo
              : styles.statusInativo,
          ]}
        >
          <Text style={styles.statusTexto}>
            {item.ativo ? "Ativo" : "Inativo"}
          </Text>
        </View>
      </View>

      <Text style={styles.informacao}>
        Professor:{" "}
        {item.professor?.nome ||
          `Professor #${item.professorId}`}
      </Text>

      <Text style={styles.informacao}>
        Criado em: {formatarData(item.dataCriacao)}
      </Text>

      <View style={styles.descricaoContainer}>
        <Text style={styles.descricaoTitulo}>
          Ficha de treino
        </Text>

        <ConteudoFicha
          descricao={item.descricao || ""}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <FlatList
        data={treinosFiltrados}
        keyExtractor={(item) =>
          String(item.treinoId)
        }
        renderItem={renderizarTreino}
        contentContainerStyle={styles.conteudo}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={atualizarLista}
            tintColor="#A855F7"
            colors={["#A855F7"]}
          />
        }
        ListHeaderComponent={
          <>
            <TouchableOpacity
              style={styles.voltar}
              onPress={() => router.back()}
            >
              <Text style={styles.voltarTexto}>
                ← Voltar
              </Text>
            </TouchableOpacity>

            <Text style={styles.titulo}>
              Gerenciar Treinos
            </Text>

            <Text style={styles.subtitulo}>
              Consulte as fichas de treino dos alunos.
            </Text>

            <View style={styles.indicadores}>
              <View style={styles.indicador}>
                <Text style={styles.numeroIndicador}>
                  {totalTreinos}
                </Text>
                <Text style={styles.labelIndicador}>
                  Total
                </Text>
              </View>

              <View style={styles.indicador}>
                <Text style={styles.numeroIndicador}>
                  {treinosAtivos}
                </Text>
                <Text style={styles.labelIndicador}>
                  Ativos
                </Text>
              </View>

              <View style={styles.indicador}>
                <Text style={styles.numeroIndicador}>
                  {treinosInativos}
                </Text>
                <Text style={styles.labelIndicador}>
                  Inativos
                </Text>
              </View>
            </View>

            <TextInput
              style={styles.pesquisa}
              placeholder="Pesquisar aluno, professor ou treino..."
              placeholderTextColor="#A89BB9"
              value={pesquisa}
              onChangeText={setPesquisa}
            />

            <TouchableOpacity
  style={styles.botaoNovo}
  onPress={() => router.push("/admin-cadastrar-treino")}
>
  <Text style={styles.botaoNovoTexto}>
    + Nova ficha de treino
  </Text>
</TouchableOpacity>

            <Text style={styles.tituloLista}>
              Fichas cadastradas
            </Text>

            {carregando ? (
              <ActivityIndicator
                size="large"
                color="#A855F7"
                style={{ marginVertical: 24 }}
              />
            ) : null}
          </>
        }
        ListEmptyComponent={
          !carregando ? (
            <Text style={styles.vazio}>
              {pesquisa.trim()
                ? "Nenhum treino encontrado para esta pesquisa."
                : "Nenhuma ficha de treino cadastrada."}
            </Text>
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
    paddingBottom: 40,
  },

  voltar: {
    marginTop: 15,
    marginBottom: 22,
  },

  voltarTexto: {
    color: "#C084FC",
    fontSize: 16,
    fontWeight: "600",
  },

  titulo: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "bold",
  },

  subtitulo: {
    color: "#B9A9CD",
    fontSize: 14,
    marginTop: 7,
    marginBottom: 25,
  },

  indicadores: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 22,
  },

  indicador: {
    flex: 1,
    backgroundColor: "#281B3D",
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
  },

  numeroIndicador: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "bold",
  },

  labelIndicador: {
    color: "#C4B5D8",
    fontSize: 12,
    marginTop: 5,
  },

  pesquisa: {
    backgroundColor: "#281B3D",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 14,
    color: "#FFFFFF",
    fontSize: 14,
    marginBottom: 15,
  },

  botaoNovo: {
    backgroundColor: "#7944D9",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 28,
  },

  botaoNovoTexto: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },

  tituloLista: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },

  card: {
    backgroundColor: "#281B3D",
    borderRadius: 15,
    padding: 17,
    marginBottom: 15,
  },

  cardTopo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
  },

  nomeAluno: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
    flex: 1,
  },

  status: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },

  statusAtivo: {
    backgroundColor: "#245C46",
  },

  statusInativo: {
    backgroundColor: "#60404A",
  },

  statusTexto: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },

  informacao: {
    color: "#C4B5D8",
    fontSize: 13,
    marginBottom: 7,
  },

  descricaoContainer: {
    borderTopWidth: 1,
    borderTopColor: "#45345F",
    marginTop: 12,
    paddingTop: 13,
  },

  descricaoTitulo: {
    color: "#C084FC",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 12,
  },

  descricao: {
    color: "#FFFFFF",
    fontSize: 14,
    lineHeight: 21,
  },

  nomeFicha: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 7,
  },

  detalheFicha: {
    color: "#C4B5D8",
    fontSize: 13,
    marginBottom: 5,
  },

  tituloExercicios: {
    color: "#C084FC",
    fontSize: 15,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 12,
  },

  cardExercicio: {
    backgroundColor: "#38274F",
    borderRadius: 12,
    padding: 13,
    marginBottom: 9,
  },

  nomeExercicio: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 7,
  },

  seriesExercicio: {
    color: "#D8C7EA",
    fontSize: 13,
  },

  observacaoExercicio: {
    color: "#BFA9D6",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },

  observacoesGerais: {
    backgroundColor: "#38274F",
    borderRadius: 12,
    padding: 13,
    marginTop: 10,
  },

  observacoesTitulo: {
    color: "#C084FC",
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 7,
  },

  vazio: {
    color: "#B9A9CD",
    fontSize: 14,
    textAlign: "center",
    marginTop: 25,
  },
});
