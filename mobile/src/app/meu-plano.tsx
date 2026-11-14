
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

import type { MatriculaAluno } from "../services/matriculas";
import { consultarMeuPlano } from "../services/matriculas";

export default function MeuPlanoScreen() {
  const [matricula, setMatricula] =
    useState<MatriculaAluno | null>(null);

  const [nomeAluno, setNomeAluno] =
    useState<string | null>(null);

  const [carregando, setCarregando] =
    useState(true);

  const [erro, setErro] = useState("");

  const [atualizacao, setAtualizacao] =
    useState(0);

  // CONSULTAR MATRÍCULA NA API
  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregarPlano() {
        setCarregando(true);
        setErro("");
        setMatricula(null);

        try {
          // Verificar autenticação
          const autenticado =
            await alunoEstaAutenticado();

          if (!ativo) return;

          if (!autenticado) {
            router.replace("/");
            return;
          }

          // Buscar nome do aluno autenticado
          const nome = await obterNome();

          if (!ativo) return;

          setNomeAluno(nome);

          // Consultar plano no backend
          const dados = await consultarMeuPlano();

          if (!ativo) return;

          setMatricula(dados);

        } catch (error) {
          if (!ativo) return;

          const mensagem =
            error instanceof Error
              ? error.message
              : "Não foi possível carregar seu plano.";

          setErro(mensagem);

        } finally {
          if (ativo) {
            setCarregando(false);
          }
        }
      }

      carregarPlano();

      return () => {
        ativo = false;
      };
    }, [atualizacao])
  );

  // FORMATAR DATA
  function formatarData(
    data?: string | null
  ): string {
    if (!data) {
      return "Não informada";
    }

    const partes = data.slice(0, 10).split("-");

    if (partes.length !== 3) {
      return "Não informada";
    }

    const [ano, mes, dia] = partes;

    if (!ano || !mes || !dia) {
      return "Não informada";
    }

    return `${dia}/${mes}/${ano}`;
  }

  // FORMATAR VALOR
  function formatarValor(
    valor: number
  ): string {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  // NOME DO ALUNO
  const nomeExibido =
    matricula?.aluno?.nome?.trim() ||
    nomeAluno?.trim() ||
    "Não informado";

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.conteudo}>
        {/* BOTÃO VOLTAR */}
        <Pressable
          style={styles.voltar}
          onPress={() => router.back()}
        >
          <Text style={styles.voltarTexto}>
            ← Voltar
          </Text>
        </Pressable>

        {/* CABEÇALHO */}
        <Text style={styles.titulo}>
          Meu Plano
        </Text>

        <Text style={styles.subtitulo}>
          Consulte os detalhes da sua matrícula.
        </Text>

        {/* CARREGANDO */}
        {carregando ? (
          <View style={styles.estado}>
            <ActivityIndicator
              size="large"
              color="#A855F7"
            />

            <Text style={styles.estadoTexto}>
              Carregando seu plano...
            </Text>
          </View>
        ) : erro ? (
          /* ERRO */
          <View style={styles.cardBranco}>
            <Text style={styles.erroTitulo}>
              Não foi possível consultar o plano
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
        ) : !matricula ? (
          /* SEM MATRÍCULA */
          <View style={styles.cardBranco}>
            <Text style={styles.erroTitulo}>
              Nenhuma matrícula ativa
            </Text>

            <Text style={styles.textoSecundario}>
              Não encontramos uma matrícula ativa
              vinculada à sua conta.
            </Text>
          </View>
        ) : (
          <>
            {/* CARD PRINCIPAL DO PLANO */}
            <View style={styles.cardRoxo}>
              <Text style={styles.etiqueta}>
                SEU PLANO
              </Text>

              <Text style={styles.nomePlano}>
                {matricula.plano?.nome ||
                  "Plano não informado"}
              </Text>

              <Text style={styles.valorPlano}>
                {matricula.plano
                  ? formatarValor(
                      matricula.plano.valor
                    )
                  : "Valor não informado"}
              </Text>

              <Text style={styles.duracao}>
                {matricula.plano?.duracaoMeses
                  ? `Duração: ${matricula.plano.duracaoMeses} mês(es)`
                  : "Duração não informada"}
              </Text>
            </View>

            {/* DETALHES DA MATRÍCULA */}
            <View style={styles.cardBranco}>
              <Text style={styles.secaoTitulo}>
                Detalhes da matrícula
              </Text>

              {/* ALUNO */}
              <Text style={styles.label}>
                Aluno
              </Text>

              <Text style={styles.valor}>
                {nomeExibido}
              </Text>

              <View style={styles.divisor} />

              {/* DATA DE INÍCIO */}
              <Text style={styles.label}>
                Data de início
              </Text>

              <Text style={styles.valor}>
                {formatarData(
                  matricula.dataInicio
                )}
              </Text>

              <View style={styles.divisor} />

              {/* DATA DE TÉRMINO */}
              <Text style={styles.label}>
                Data de término
              </Text>

              <Text style={styles.valor}>
                {formatarData(
                  matricula.dataFim
                )}
              </Text>

              <View style={styles.divisor} />

              {/* SITUAÇÃO */}
              <Text style={styles.label}>
                Situação da matrícula
              </Text>

              <Text style={styles.status}>
                {matricula.status ||
                  "Não informada"}
              </Text>
            </View>
          </>
        )}

        {/* RODAPÉ */}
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
    marginBottom: 20,
  },

  etiqueta: {
    color: "#E9D5FF",
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 12,
  },

  nomePlano: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 12,
  },

  valorPlano: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "700",
  },

  duracao: {
    color: "#E9D5FF",
    fontSize: 13,
    marginTop: 12,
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

  erroTitulo: {
    color: "#21132F",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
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
