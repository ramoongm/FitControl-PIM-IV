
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

import type { PresencaAluno } from "../services/presencas";
import { consultarMinhasPresencas } from "../services/presencas";

export default function MinhaPresencaScreen() {
  const [presencas, setPresencas] = useState<PresencaAluno[]>([]);
  const [nomeAluno, setNomeAluno] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [atualizacao, setAtualizacao] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregarPresencas() {
        setCarregando(true);
        setErro("");

        try {
          const autenticado = await alunoEstaAutenticado();

          if (!ativo) return;

          if (!autenticado) {
            router.replace("/");
            return;
          }

          const nome = await obterNome();
          if (!ativo) return;

          setNomeAluno(nome || "");

          const dados = await consultarMinhasPresencas();

          if (!ativo) return;

          // Organizar da data mais recente para a mais antiga
          const ordenadas = [...dados].sort(
            (a, b) =>
              new Date(b.data).getTime() -
              new Date(a.data).getTime()
          );

          setPresencas(ordenadas);
        } catch (error) {
          if (!ativo) return;

          setErro(
            error instanceof Error
              ? error.message
              : "Não foi possível consultar suas presenças."
          );
        } finally {
          if (ativo) {
            setCarregando(false);
          }
        }
      }

      carregarPresencas();

      return () => {
        ativo = false;
      };
    }, [atualizacao])
  );

  function formatarData(data?: string | null): string {
    if (!data) return "Não informada";

    const partes = data.slice(0, 10).split("-");

    if (partes.length !== 3) {
      return "Não informada";
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  // Contar somente registros com status "Presente"
  const totalPresencas = presencas.filter(
    (p) => p.status?.trim().toLowerCase() === "presente"
  ).length;

  const totalRegistros = presencas.length;

  const nomeExibido =
    presencas.find((p) => p.aluno?.nome)?.aluno?.nome ||
    nomeAluno ||
    "Aluno FitControl";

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

        {/* CABEÇALHO */}
        <Text style={styles.titulo}>Minha Presença</Text>

        <Text style={styles.subtitulo}>
          Acompanhe seu histórico de frequência na academia.
        </Text>

        {carregando ? (
          <View style={styles.estado}>
            <ActivityIndicator
              size="large"
              color="#A855F7"
            />
            <Text style={styles.estadoTexto}>
              Carregando suas presenças...
            </Text>
          </View>
        ) : erro ? (
          <View style={styles.cardBranco}>
            <Text style={styles.secaoTitulo}>
              Não foi possível consultar suas presenças
            </Text>

            <Text style={styles.textoSecundario}>
              {erro}
            </Text>

            <Pressable
              style={styles.botao}
              onPress={() => setAtualizacao((n) => n + 1)}
            >
              <Text style={styles.botaoTexto}>
                Tentar novamente
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            {/* RESUMO */}
            <View style={styles.cardRoxo}>
              <Text style={styles.etiqueta}>
                HISTÓRICO DE FREQUÊNCIA
              </Text>

              <Text style={styles.nomeAluno}>
                {nomeExibido}
              </Text>

              <View style={styles.resumoLinha}>
                <View style={styles.resumoItem}>
                  <Text style={styles.resumoNumero}>
                    {totalPresencas}
                  </Text>
                  <Text style={styles.resumoTexto}>
                    Presenças
                  </Text>
                </View>

                <View style={styles.resumoItem}>
                  <Text style={styles.resumoNumero}>
                    {totalRegistros}
                  </Text>
                  <Text style={styles.resumoTexto}>
                    Registros
                  </Text>
                </View>
              </View>
            </View>

            {/* HISTÓRICO */}
            <Text style={styles.tituloHistorico}>
              Meu histórico
            </Text>

            {presencas.length === 0 ? (
              <View style={styles.cardBranco}>
                <Text style={styles.secaoTitulo}>
                  Nenhuma presença registrada
                </Text>

                <Text style={styles.textoSecundario}>
                  Ainda não encontramos registros de
                  frequência vinculados à sua conta.
                </Text>
              </View>
            ) : (
              presencas.map((presenca) => {
                const presente =
                  presenca.status?.trim().toLowerCase() ===
                  "presente";

                return (
                  <View
                    key={presenca.presencaId}
                    style={styles.cardPresenca}
                  >
                    <View style={styles.iconeBox}>
                      <Text style={styles.icone}>
                        {presente ? "✓" : "•"}
                      </Text>
                    </View>

                    <View style={styles.infoPresenca}>
                      <Text style={styles.data}>
                        {formatarData(presenca.data)}
                      </Text>

                      <Text style={styles.descricao}>
                        Registro de frequência
                      </Text>
                    </View>

                    <Text
                      style={[
                        styles.status,
                        presente
                          ? styles.statusPresente
                          : styles.statusOutro,
                      ]}
                    >
                      {presenca.status || "Não informado"}
                    </Text>
                  </View>
                );
              })
            )}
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
    lineHeight: 22,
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
    marginBottom: 30,
  },

  etiqueta: {
    color: "#E9D5FF",
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 12,
  },

  nomeAluno: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800",
    marginBottom: 24,
  },

  resumoLinha: {
    flexDirection: "row",
    gap: 15,
  },

  resumoItem: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 15,
    padding: 17,
  },

  resumoNumero: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "800",
  },

  resumoTexto: {
    color: "#F3E8FF",
    fontSize: 13,
    marginTop: 5,
  },

  tituloHistorico: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
    marginBottom: 17,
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
    marginBottom: 15,
  },

  textoSecundario: {
    color: "#746B80",
    fontSize: 14,
    lineHeight: 22,
  },

  cardPresenca: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 17,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  iconeBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F3E8FF",
    alignItems: "center",
    justifyContent: "center",
  },

  icone: {
    color: "#7027B7",
    fontSize: 22,
    fontWeight: "800",
  },

  infoPresenca: {
    flex: 1,
  },

  data: {
    color: "#21132F",
    fontSize: 15,
    fontWeight: "800",
  },

  descricao: {
    color: "#746B80",
    fontSize: 12,
    marginTop: 5,
  },

  status: {
    fontSize: 12,
    fontWeight: "800",
    flexShrink: 1,
    textAlign: "right",
  },

  statusPresente: {
    color: "#15803D",
  },

  statusOutro: {
    color: "#9333EA",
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
