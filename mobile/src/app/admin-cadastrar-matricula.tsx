
import { router } from "expo-router";
import { useEffect, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
    listarAlunosAdmin,
    type AlunoAdmin,
} from "../services/admin-alunos";

import {
    listarPlanosAdmin,
    type PlanoAdmin,
} from "../services/admin-planos";

import {
    cadastrarMatriculaAdmin,
    listarMatriculasAdmin,
    type MatriculaAluno,
} from "../services/matriculas";

export default function AdminCadastrarMatricula() {
  const [alunos, setAlunos] = useState<AlunoAdmin[]>([]);
  const [planos, setPlanos] = useState<PlanoAdmin[]>([]);
  const [matriculas, setMatriculas] = useState<MatriculaAluno[]>([]);

  const [alunoId, setAlunoId] = useState<number | null>(null);
  const [planoId, setPlanoId] = useState<number | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      try {
        const [listaAlunos, listaPlanos, listaMatriculas] =
          await Promise.all([
            listarAlunosAdmin(),
            listarPlanosAdmin(),
            listarMatriculasAdmin(),
          ]);

        if (!ativo) return;

        setAlunos(listaAlunos.filter((aluno) => aluno.ativo));
        setPlanos(listaPlanos.filter((plano) => plano.ativo));
        setMatriculas(listaMatriculas);
      } catch (error) {
        if (!ativo) return;

        setErro(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar os dados."
        );
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarDados();

    return () => {
      ativo = false;
    };
  }, []);

  const alunoSelecionado = alunos.find(
    (aluno) => aluno.alunoId === alunoId
  );

  const planoSelecionado = planos.find(
    (plano) => plano.planoId === planoId
  );

  const matriculaAtiva = matriculas.find((matricula) => {
    if (matricula.alunoId !== alunoId) return false;

    if (matricula.status.toLowerCase() !== "ativa") {
      return false;
    }

    if (!matricula.dataFim) return true;

    const hoje = new Date();
    const dataHoje = [
      hoje.getFullYear(),
      String(hoje.getMonth() + 1).padStart(2, "0"),
      String(hoje.getDate()).padStart(2, "0"),
    ].join("-");

    return matricula.dataFim.substring(0, 10) >= dataHoje;
  });

  function formatarValor(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  async function confirmarCadastro() {
    if (salvando) return;

    if (!alunoId) {
      Alert.alert("Atenção", "Selecione um aluno.");
      return;
    }

    if (!planoId) {
      Alert.alert("Atenção", "Selecione um plano.");
      return;
    }

    if (matriculaAtiva) {
      Alert.alert(
        "Substituir matrícula?",
        "Este aluno já possui uma matrícula ativa. Ao continuar, a matrícula anterior será cancelada e uma nova será criada.",
        [
          {
            text: "Voltar",
            style: "cancel",
          },
          {
            text: "Confirmar",
            onPress: () => salvarMatricula(),
          },
        ]
      );

      return;
    }

    Alert.alert(
      "Confirmar matrícula",
      `Deseja matricular ${alunoSelecionado?.nome || "o aluno"} no plano ${planoSelecionado?.nome || "selecionado"}?`,
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Confirmar",
          onPress: () => salvarMatricula(),
        },
      ]
    );
  }

  async function salvarMatricula() {
    if (salvando || !alunoId || !planoId) return;

    setSalvando(true);

    try {
      await cadastrarMatriculaAdmin({
        alunoId,
        planoId,
      });

      Alert.alert(
        "Sucesso!",
        "Matrícula cadastrada com sucesso.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Erro ao cadastrar matrícula",
        error instanceof Error
          ? error.message
          : "Não foi possível cadastrar a matrícula."
      );
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centralizado}>
          <ActivityIndicator
            size="large"
            color="#A855F7"
          />
          <Text style={styles.textoSecundario}>
            Carregando alunos e planos...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={() => router.back()}
          style={styles.voltar}
        >
          <Text style={styles.textoVoltar}>
            ‹ Voltar
          </Text>
        </Pressable>

        <Text style={styles.etiqueta}>
          FITCONTROL ADMIN
        </Text>

        <Text style={styles.titulo}>
          Nova Matrícula
        </Text>

        <Text style={styles.textoSecundario}>
          Selecione o aluno e o plano para realizar a matrícula.
        </Text>

        {erro ? (
          <View style={styles.aviso}>
            <Text style={styles.textoAviso}>
              {erro}
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.tituloSecao}>
              1. Selecione o aluno
            </Text>

            <View style={styles.card}>
              {alunos.length === 0 ? (
                <Text style={styles.textoSecundario}>
                  Nenhum aluno ativo encontrado.
                </Text>
              ) : (
                alunos.map((aluno) => (
                  <Pressable
                    key={aluno.alunoId}
                    style={[
                      styles.opcao,
                      alunoId === aluno.alunoId &&
                        styles.opcaoSelecionada,
                    ]}
                    onPress={() => setAlunoId(aluno.alunoId)}
                  >
                    <View style={styles.opcaoConteudo}>
                      <Text style={styles.nomeOpcao}>
                        {aluno.nome}
                      </Text>
                      <Text style={styles.detalheOpcao}>
                        {aluno.email || `Aluno #${aluno.alunoId}`}
                      </Text>
                    </View>

                    <Text style={styles.marcador}>
                      {alunoId === aluno.alunoId ? "◉" : "○"}
                    </Text>
                  </Pressable>
                ))
              )}
            </View>

            <Text style={styles.tituloSecao}>
              2. Selecione o plano
            </Text>

            <View style={styles.card}>
              {planos.length === 0 ? (
                <Text style={styles.textoSecundario}>
                  Nenhum plano ativo encontrado.
                </Text>
              ) : (
                planos.map((plano) => (
                  <Pressable
                    key={plano.planoId}
                    style={[
                      styles.opcao,
                      planoId === plano.planoId &&
                        styles.opcaoSelecionada,
                    ]}
                    onPress={() => setPlanoId(plano.planoId)}
                  >
                    <View style={styles.opcaoConteudo}>
                      <Text style={styles.nomeOpcao}>
                        {plano.nome}
                      </Text>
                      <Text style={styles.detalheOpcao}>
                        {plano.duracaoMeses} mês(es)
                      </Text>
                      <Text style={styles.valor}>
                        {formatarValor(plano.valor)}
                      </Text>
                    </View>

                    <Text style={styles.marcador}>
                      {planoId === plano.planoId ? "◉" : "○"}
                    </Text>
                  </Pressable>
                ))
              )}
            </View>

            {alunoSelecionado && planoSelecionado && (
              <View style={styles.resumo}>
                <Text style={styles.tituloResumo}>
                  Resumo da matrícula
                </Text>

                <Text style={styles.linhaResumo}>
                  Aluno: {alunoSelecionado.nome}
                </Text>

                <Text style={styles.linhaResumo}>
                  Plano: {planoSelecionado.nome}
                </Text>

                <Text style={styles.linhaResumo}>
                  Duração: {planoSelecionado.duracaoMeses} mês(es)
                </Text>

                <Text style={styles.linhaResumo}>
                  Valor: {formatarValor(planoSelecionado.valor)}
                </Text>

                <Text style={styles.observacao}>
                  As datas de início e vencimento serão definidas
                  automaticamente pela API.
                </Text>

                {matriculaAtiva && (
                  <View style={styles.aviso}>
                    <Text style={styles.textoAviso}>
                      Atenção: este aluno já possui uma matrícula
                      ativa. A matrícula anterior será cancelada
                      após sua confirmação.
                    </Text>
                  </View>
                )}
              </View>
            )}

            <Pressable
              style={[
                styles.botaoSalvar,
                (salvando || !alunoId || !planoId) &&
                  styles.botaoDesabilitado,
              ]}
              disabled={salvando || !alunoId || !planoId}
              onPress={confirmarCadastro}
            >
              {salvando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.textoBotao}>
                  Confirmar matrícula
                </Text>
              )}
            </Pressable>
          </>
        )}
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
    padding: 22,
    paddingBottom: 45,
  },

  centralizado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  voltar: {
    marginBottom: 22,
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
    marginBottom: 10,
  },

  titulo: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "800",
    marginBottom: 10,
  },

  textoSecundario: {
    color: "#C9B9DE",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },

  tituloSecao: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 30,
    marginBottom: 14,
  },

  card: {
    backgroundColor: "#281B3D",
    borderRadius: 16,
    padding: 12,
  },

  opcao: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 12,
    padding: 15,
    marginBottom: 8,
    backgroundColor: "#352447",
    borderWidth: 1,
    borderColor: "transparent",
  },

  opcaoSelecionada: {
    borderColor: "#A855F7",
    backgroundColor: "#4B2C6B",
  },

  opcaoConteudo: {
    flex: 1,
  },

  nomeOpcao: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },

  detalheOpcao: {
    color: "#C9B9DE",
    fontSize: 12,
    marginTop: 5,
  },

  valor: {
    color: "#D8B4FE",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 7,
  },

  marcador: {
    color: "#D8B4FE",
    fontSize: 24,
    marginLeft: 10,
  },

  resumo: {
    backgroundColor: "#302044",
    borderRadius: 16,
    padding: 20,
    marginTop: 28,
  },

  tituloResumo: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },

  linhaResumo: {
    color: "#E9D5FF",
    fontSize: 14,
    marginBottom: 9,
  },

  observacao: {
    color: "#B9A8CC",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 12,
  },

  aviso: {
    backgroundColor: "#50331C",
    borderRadius: 12,
    padding: 15,
    marginTop: 15,
  },

  textoAviso: {
    color: "#FDE68A",
    fontSize: 13,
    lineHeight: 20,
  },

  botaoSalvar: {
    backgroundColor: "#7944D9",
    borderRadius: 14,
    padding: 18,
    alignItems: "center",
    marginTop: 30,
  },

  botaoDesabilitado: {
    opacity: 0.5,
  },

  textoBotao: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
