
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import {
    alunoEstaAutenticado,
    obterNome,
} from "../services/auth";

import type { TreinoAluno } from "../services/treinos";
import { consultarMeuTreino } from "../services/treinos";

// ESTRUTURA DOS EXERCÍCIOS
interface Exercicio {
  nome: string;
  series?: number | string;
  repeticoes?: number | string;
  observacao?: string;
}

// ESTRUTURA DA FICHA
interface FichaTreino {
  nome?: string;
  foco?: string;
  duracao?: string;
  exercicios?: Exercicio[];
  observacoes?: string;
}

// INTERPRETA A DESCRIÇÃO RECEBIDA DA API
function interpretarFicha(descricao: string): {
  ficha: FichaTreino | null;
  texto: string;
} {
  if (!descricao?.trim()) {
    return { ficha: null, texto: "" };
  }

  try {
    const dados: unknown = JSON.parse(descricao);

    if (
      typeof dados !== "object" ||
      dados === null ||
      Array.isArray(dados)
    ) {
      return { ficha: null, texto: descricao };
    }

    const objeto = dados as Record<string, unknown>;

    // Reconhece uma ficha estruturada
    if (!Array.isArray(objeto.exercicios)) {
      return { ficha: null, texto: descricao };
    }

    const exercicios: Exercicio[] = objeto.exercicios
      .filter(
        (item): item is Record<string, unknown> =>
          typeof item === "object" &&
          item !== null &&
          !Array.isArray(item)
      )
      .map((item) => ({
        nome:
          typeof item.nome === "string"
            ? item.nome
            : "Exercício sem nome",

        series:
          typeof item.series === "number" ||
          typeof item.series === "string"
            ? item.series
            : undefined,

        repeticoes:
          typeof item.repeticoes === "number" ||
          typeof item.repeticoes === "string"
            ? item.repeticoes
            : undefined,

        observacao:
          typeof item.observacao === "string"
            ? item.observacao
            : undefined,
      }));

    const ficha: FichaTreino = {
      nome:
        typeof objeto.nome === "string"
          ? objeto.nome
          : undefined,

      foco:
        typeof objeto.foco === "string"
          ? objeto.foco
          : undefined,

      duracao:
        typeof objeto.duracao === "string"
          ? objeto.duracao
          : undefined,

      exercicios,

      observacoes:
        typeof objeto.observacoes === "string"
          ? objeto.observacoes
          : undefined,
    };

    return { ficha, texto: "" };
  } catch {
    // Mantém compatibilidade com treinos em texto comum
    return { ficha: null, texto: descricao };
  }
}

export default function MeusTreinosScreen() {
  const [treino, setTreino] =
    useState<TreinoAluno | null>(null);

  const [nomeAluno, setNomeAluno] =
    useState<string | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [atualizacao, setAtualizacao] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregarTreino() {
        setCarregando(true);
        setErro("");
        setTreino(null);

        try {
          const autenticado =
            await alunoEstaAutenticado();

          if (!ativo) return;

          if (!autenticado) {
            router.replace("/");
            return;
          }

          const nome = await obterNome();

          if (!ativo) return;

          setNomeAluno(nome);

          const dados = await consultarMeuTreino();

          if (ativo) {
            setTreino(dados);
          }
        } catch (error) {
          if (ativo) {
            setErro(
              error instanceof Error
                ? error.message
                : "Não foi possível carregar seu treino."
            );
          }
        } finally {
          if (ativo) {
            setCarregando(false);
          }
        }
      }

      carregarTreino();

      return () => {
        ativo = false;
      };
    }, [atualizacao])
  );

  function formatarData(data?: string | null) {
    if (!data) return "Não informada";

    const partes = data.slice(0, 10).split("-");

    if (partes.length !== 3) {
      return "Não informada";
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  const { ficha, texto } = interpretarFicha(
    treino?.descricao ?? ""
  );

  const nomeExibido =
    treino?.aluno?.nome?.trim() ||
    nomeAluno?.trim() ||
    "Não informado";

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.conteudo}>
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
          Meus Treinos
        </Text>

        <Text style={styles.subtitulo}>
          Acompanhe sua ficha de treino.
        </Text>

        {carregando ? (
          <View style={styles.estado}>
            <ActivityIndicator
              size="large"
              color="#A855F7"
            />

            <Text style={styles.estadoTexto}>
              Carregando seu treino...
            </Text>
          </View>
        ) : erro ? (
          <View style={styles.cardBranco}>
            <Text style={styles.secaoTitulo}>
              Não foi possível consultar o treino
            </Text>

            <Text style={styles.textoSecundario}>
              {erro}
            </Text>

            <Pressable
              style={styles.botao}
              onPress={() =>
                setAtualizacao((n) => n + 1)
              }
            >
              <Text style={styles.botaoTexto}>
                Tentar novamente
              </Text>
            </Pressable>
          </View>
        ) : !treino ? (
          <View style={styles.cardBranco}>
            <Text style={styles.secaoTitulo}>
              Nenhum treino ativo
            </Text>

            <Text style={styles.textoSecundario}>
              Ainda não encontramos uma ficha de treino
              ativa vinculada à sua conta.
            </Text>
          </View>
        ) : (
          <>
            {/* RESUMO DO TREINO */}
            <View style={styles.cardRoxo}>
              <Text style={styles.etiqueta}>
                SUA FICHA DE TREINO
              </Text>

              <Text style={styles.nomeTreino}>
                {ficha?.nome || "Meu Treino"}
              </Text>

              {ficha?.foco ? (
                <Text style={styles.foco}>
                  {ficha.foco}
                </Text>
              ) : null}

              {ficha?.duracao ? (
                <Text style={styles.duracao}>
                  Duração: {ficha.duracao}
                </Text>
              ) : null}

              {!ficha && texto ? (
                <Text style={styles.descricaoTreino}>
                  {texto}
                </Text>
              ) : null}
            </View>

            {/* LISTA DE EXERCÍCIOS */}
            {ficha ? (
              <View style={styles.secaoExercicios}>
                <Text style={styles.tituloExercicios}>
                  Exercícios
                </Text>

                {ficha.exercicios?.length ? (
                  ficha.exercicios.map((exercicio, index) => (
                    <View
                      key={`${index}-${exercicio.nome}`}
                      style={styles.cardExercicio}
                    >
                      <View style={styles.linhaExercicio}>
                        <View style={styles.numero}>
                          <Text style={styles.numeroTexto}>
                            {index + 1}
                          </Text>
                        </View>

                        <View style={styles.infoExercicio}>
                          <Text style={styles.nomeExercicio}>
                            {exercicio.nome}
                          </Text>

                          <Text style={styles.series}>
                            {exercicio.series ?? "-"} séries
                            {" × "}
                            {exercicio.repeticoes ?? "-"} repetições
                          </Text>
                        </View>
                      </View>

                      {exercicio.observacao ? (
                        <View style={styles.observacaoBox}>
                          <Text style={styles.observacao}>
                            {exercicio.observacao}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  ))
                ) : (
                  <Text style={styles.semExercicios}>
                    Nenhum exercício informado.
                  </Text>
                )}

                {ficha.observacoes ? (
                  <View style={styles.observacoesGerais}>
                    <Text style={styles.observacoesTitulo}>
                      Observações gerais
                    </Text>

                    <Text style={styles.observacoesTexto}>
                      {ficha.observacoes}
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* DETALHES */}
            <View style={styles.cardBranco}>
              <Text style={styles.secaoTitulo}>
                Detalhes do treino
              </Text>

              <Text style={styles.label}>
                Aluno
              </Text>

              <Text style={styles.valor}>
                {nomeExibido}
              </Text>

              <View style={styles.divisor} />

              <Text style={styles.label}>
                Professor responsável
              </Text>

              <Text style={styles.valor}>
                {treino.professor?.nome ||
                  "Não informado"}
              </Text>

              <View style={styles.divisor} />

              <Text style={styles.label}>
                Data de criação
              </Text>

              <Text style={styles.valor}>
                {formatarData(treino.dataCriacao)}
              </Text>

              <View style={styles.divisor} />

              <Text style={styles.label}>
                Situação
              </Text>

              <Text style={styles.status}>
                {treino.ativo ? "Ativo" : "Inativo"}
              </Text>
            </View>
          </>
        )}

        <Text style={styles.rodape}>
          FitControl Mobile • 2026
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
    paddingTop: 32,
    paddingBottom: 45,
  },

  voltar: {
    marginBottom: 28,
  },

  voltarTexto: {
    color: "#E9D5FF",
    fontSize: 15,
    fontWeight: "700",
  },

  titulo: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
  },

  subtitulo: {
    color: "#B9A8CC",
    fontSize: 14,
    marginTop: 8,
    marginBottom: 28,
  },

  estado: {
    alignItems: "center",
    paddingVertical: 55,
  },

  estadoTexto: {
    color: "#C4B5D6",
    marginTop: 15,
  },

  cardRoxo: {
    backgroundColor: "#7027B7",
    borderRadius: 22,
    padding: 25,
    marginBottom: 25,
  },

  etiqueta: {
    color: "#E9D5FF",
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 12,
  },

  nomeTreino: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "800",
    marginBottom: 10,
  },

  foco: {
    color: "#F3E8FF",
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 10,
  },

  duracao: {
    color: "#E9D5FF",
    fontSize: 14,
    marginTop: 5,
  },

  descricaoTreino: {
    color: "#F3E8FF",
    fontSize: 15,
    lineHeight: 24,
    marginTop: 12,
  },

  secaoExercicios: {
    marginBottom: 25,
  },

  tituloExercicios: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
    marginBottom: 17,
  },

  cardExercicio: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
    marginBottom: 13,
  },

  linhaExercicio: {
    flexDirection: "row",
    alignItems: "center",
  },

  numero: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F3E8FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },

  numeroTexto: {
    color: "#7027B7",
    fontSize: 16,
    fontWeight: "800",
  },

  infoExercicio: {
    flex: 1,
  },

  nomeExercicio: {
    color: "#21132F",
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 6,
  },

  series: {
    color: "#746B80",
    fontSize: 14,
  },

  observacaoBox: {
    backgroundColor: "#F8F4FC",
    borderRadius: 10,
    padding: 12,
    marginTop: 15,
  },

  observacao: {
    color: "#665775",
    fontSize: 13,
    lineHeight: 19,
  },

  semExercicios: {
    color: "#C4B5D6",
    fontSize: 14,
    marginBottom: 15,
  },

  observacoesGerais: {
    backgroundColor: "#241535",
    borderRadius: 15,
    padding: 18,
    marginTop: 8,
  },

  observacoesTitulo: {
    color: "#E9D5FF",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 8,
  },

  observacoesTexto: {
    color: "#F3E8FF",
    fontSize: 14,
    lineHeight: 21,
  },

  cardBranco: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
  },

  secaoTitulo: {
    color: "#21132F",
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 24,
  },

  label: {
    color: "#746B80",
    fontSize: 13,
    marginBottom: 6,
  },

  valor: {
    color: "#21132F",
    fontSize: 16,
    fontWeight: "700",
  },

  status: {
    color: "#7027B7",
    fontSize: 16,
    fontWeight: "800",
  },

  divisor: {
    height: 1,
    backgroundColor: "#EEE7F5",
    marginVertical: 18,
  },

  textoSecundario: {
    color: "#746B80",
    fontSize: 14,
    lineHeight: 22,
  },

  botao: {
    backgroundColor: "#9333EA",
    borderRadius: 12,
    padding: 15,
    marginTop: 22,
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
