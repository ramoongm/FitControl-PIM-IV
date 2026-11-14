
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
    listarMatriculasAdmin,
    type MatriculaAluno,
} from "../services/matriculas";

import {
    obterTipoUsuario,
    obterToken,
} from "../services/auth";

export default function AdminMatriculas() {
  const [matriculas, setMatriculas] = useState<MatriculaAluno[]>([]);
  const [pesquisa, setPesquisa] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState("");

  const carregarMatriculas = useCallback(async () => {
    try {
      setErro("");

      const dados = await listarMatriculasAdmin();

      setMatriculas(
        [...dados].sort(
          (a, b) => b.matriculaId - a.matriculaId
        )
      );
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar as matrículas."
      );
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function verificarAcesso() {
        try {
          const token = await obterToken();

          const perfil = (
            (await obterTipoUsuario()) || ""
          )
            .trim()
            .toLowerCase();

          if (!ativo) return;

          if (
            !token ||
            (perfil !== "admin" &&
              perfil !== "administrador")
          ) {
            router.replace("/");
            return;
          }

          setCarregando(true);
          await carregarMatriculas();
        } catch (error) {
          if (!ativo) return;

          setErro(
            error instanceof Error
              ? error.message
              : "Não foi possível verificar o acesso."
          );
          setCarregando(false);
        }
      }

      verificarAcesso();

      return () => {
        ativo = false;
      };
    }, [carregarMatriculas])
  );

  function atualizar() {
    setAtualizando(true);
    carregarMatriculas();
  }

  function formatarData(data: string | null) {
    if (!data) return "Não informada";

    const partes = data.substring(0, 10).split("-");

    if (partes.length !== 3) return data;

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  function formatarValor(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function statusNormalizado(status: string) {
    return status.trim().toLowerCase();
  }

  const total = matriculas.length;

  const ativas = matriculas.filter(
    (item) => statusNormalizado(item.status) === "ativa"
  ).length;

  const expiradas = matriculas.filter(
    (item) => statusNormalizado(item.status) === "expirada"
  ).length;

  const canceladas = matriculas.filter(
    (item) => statusNormalizado(item.status) === "cancelada"
  ).length;

  const pesquisaNormalizada = pesquisa.trim().toLowerCase();

  const matriculasFiltradas = matriculas.filter((item) => {
    const nomeAluno = item.aluno?.nome || "";
    const nomePlano = item.plano?.nome || "";

    return (
      nomeAluno.toLowerCase().includes(pesquisaNormalizada) ||
      nomePlano.toLowerCase().includes(pesquisaNormalizada) ||
      String(item.matriculaId).includes(pesquisaNormalizada)
    );
  });

  function renderizarMatricula({
    item,
  }: {
    item: MatriculaAluno;
  }) {
    const status = statusNormalizado(item.status);

    return (
      <View style={styles.cardMatricula}>
        <View style={styles.linha}>
          <Text style={styles.nomeAluno}>
            {item.aluno?.nome || `Aluno #${item.alunoId}`}
          </Text>

          <Text
            style={[
              styles.status,
              status === "ativa"
                ? styles.statusAtiva
                : status === "expirada"
                  ? styles.statusExpirada
                  : styles.statusCancelada,
            ]}
          >
            ● {item.status}
          </Text>
        </View>

        <Text style={styles.identificador}>
          Matrícula #{item.matriculaId}
        </Text>

        <View style={styles.divisor} />

        <Text style={styles.rotulo}>Plano</Text>

        <Text style={styles.dado}>
          {item.plano?.nome || `Plano #${item.planoId}`}
        </Text>

        {item.plano && (
          <Text style={styles.valor}>
            {formatarValor(item.plano.valor)}
          </Text>
        )}

        <View style={styles.linhaDatas}>
          <View style={styles.colunaData}>
            <Text style={styles.rotulo}>Início</Text>
            <Text style={styles.dado}>
              {formatarData(item.dataInicio)}
            </Text>
          </View>

          <View style={styles.colunaData}>
            <Text style={styles.rotulo}>Vencimento</Text>
            <Text style={styles.dado}>
              {formatarData(item.dataFim)}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.cabecalho}>
        <Pressable
          onPress={() => router.back()}
          style={styles.botaoVoltar}
        >
          <Text style={styles.textoVoltar}>‹ Voltar</Text>
        </Pressable>

        <Text style={styles.etiqueta}>
          FITCONTROL ADMIN
        </Text>

        <Text style={styles.titulo}>
          Gerenciar Matrículas
        </Text>

        <Text style={styles.descricao}>
          Acompanhe as matrículas dos alunos da academia.
        </Text>
      </View>

      <View style={styles.resumo}>
        <View style={styles.cardResumo}>
          <Text style={styles.numeroResumo}>{total}</Text>
          <Text style={styles.legendaResumo}>Total</Text>
        </View>

        <View style={styles.cardResumo}>
          <Text style={styles.numeroResumo}>{ativas}</Text>
          <Text style={styles.legendaResumo}>Ativas</Text>
        </View>

        <View style={styles.cardResumo}>
          <Text style={styles.numeroResumo}>{expiradas}</Text>
          <Text style={styles.legendaResumo}>Expiradas</Text>
        </View>

        <View style={styles.cardResumo}>
          <Text style={styles.numeroResumo}>{canceladas}</Text>
          <Text style={styles.legendaResumo}>Canceladas</Text>
        </View>
      </View>

      <View style={styles.conteudo}>
        <TextInput
          style={styles.campoPesquisa}
          placeholder="Buscar aluno, plano ou matrícula..."
          placeholderTextColor="#9686AA"
          value={pesquisa}
          onChangeText={setPesquisa}
        />

        <View style={styles.linhaTitulo}>
          <Text style={styles.tituloSecao}>
            Matrículas cadastradas
          </Text>

          <Pressable onPress={atualizar}>
            <Text style={styles.atualizar}>Atualizar</Text>
          </Pressable>
        </View>

        {carregando ? (
          <View style={styles.centralizado}>
            <ActivityIndicator
              size="large"
              color="#A855F7"
            />

            <Text style={styles.mensagem}>
              Carregando matrículas...
            </Text>
          </View>
        ) : erro ? (
          <View style={styles.centralizado}>
            <Text style={styles.mensagemErro}>{erro}</Text>

            <Pressable
              style={styles.botaoTentar}
              onPress={() => {
                setCarregando(true);
                carregarMatriculas();
              }}
            >
              <Text style={styles.textoBotao}>
                Tentar novamente
              </Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={matriculasFiltradas}
            keyExtractor={(item) =>
              String(item.matriculaId)
            }
            renderItem={renderizarMatricula}
            contentContainerStyle={styles.lista}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={atualizando}
                onRefresh={atualizar}
                tintColor="#A855F7"
              />
            }
            ListEmptyComponent={
              <Text style={styles.mensagem}>
                {pesquisa
                  ? "Nenhuma matrícula encontrada para essa busca."
                  : "Nenhuma matrícula cadastrada."}
              </Text>
            }
          />
        )}

        <Pressable
          style={styles.botaoCadastrar}
          onPress={() =>
            router.push("/admin-cadastrar-matricula")
          }
        >
          <Text style={styles.textoBotao}>
            + Nova matrícula
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#10091C",
  },

  cabecalho: {
    backgroundColor: "#211333",
    padding: 22,
  },

  botaoVoltar: {
    marginBottom: 18,
  },

  textoVoltar: {
    color: "#D8B4FE",
    fontSize: 16,
    fontWeight: "600",
  },

  etiqueta: {
    color: "#C4A0F5",
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 8,
  },

  titulo: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "bold",
  },

  descricao: {
    color: "#C9B9DE",
    fontSize: 13,
    marginTop: 8,
  },

  resumo: {
    flexDirection: "row",
    padding: 12,
    gap: 8,
  },

  cardResumo: {
    flex: 1,
    backgroundColor: "#302044",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
  },

  numeroResumo: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "bold",
  },

  legendaResumo: {
    color: "#D7C8EB",
    fontSize: 10,
    marginTop: 5,
  },

  conteudo: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },

  campoPesquisa: {
    backgroundColor: "#281B3D",
    color: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
    fontSize: 14,
  },

  linhaTitulo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 15,
  },

  tituloSecao: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },

  atualizar: {
    color: "#C084FC",
    fontWeight: "600",
  },

  lista: {
    paddingBottom: 20,
    gap: 12,
  },

  cardMatricula: {
    backgroundColor: "#281B3D",
    borderRadius: 16,
    padding: 18,
  },

  linha: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  nomeAluno: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
    flex: 1,
  },

  status: {
    fontSize: 12,
    fontWeight: "600",
  },

  statusAtiva: {
    color: "#86EFAC",
  },

  statusExpirada: {
    color: "#FDE68A",
  },

  statusCancelada: {
    color: "#FCA5A5",
  },

  identificador: {
    color: "#A99BB9",
    fontSize: 12,
    marginTop: 6,
  },

  divisor: {
    height: 1,
    backgroundColor: "#49315F",
    marginVertical: 14,
  },

  rotulo: {
    color: "#B9A8CC",
    fontSize: 12,
    marginBottom: 5,
  },

  dado: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  valor: {
    color: "#D8B4FE",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 7,
  },

  linhaDatas: {
    flexDirection: "row",
    marginTop: 18,
    gap: 12,
  },

  colunaData: {
    flex: 1,
  },

  centralizado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  mensagem: {
    color: "#C9B9DE",
    textAlign: "center",
    marginTop: 12,
  },

  mensagemErro: {
    color: "#FCA5A5",
    textAlign: "center",
    marginBottom: 15,
  },

  botaoTentar: {
    backgroundColor: "#7944D9",
    borderRadius: 12,
    padding: 14,
  },

  botaoCadastrar: {
    backgroundColor: "#7944D9",
    borderRadius: 14,
    padding: 17,
    alignItems: "center",
    marginTop: 10,
  },

  textoBotao: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
});
