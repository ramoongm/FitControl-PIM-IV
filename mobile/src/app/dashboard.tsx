
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import {
    alunoEstaAutenticado,
    encerrarSessao,
} from "../services/auth";

export default function DashboardScreen() {
  const [saindo, setSaindo] = useState(false);

  const [verificandoSessao, setVerificandoSessao] =
    useState(true);

  // VERIFICAR AUTENTICAÇÃO DO ALUNO
  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function verificarSessao() {
        setVerificandoSessao(true);

        try {
          const autenticado =
            await alunoEstaAutenticado();

          if (!ativo) return;

          if (!autenticado) {
            router.replace("/");
            return;
          }

          setVerificandoSessao(false);
        } catch (erro) {
          console.error(
            "Erro ao verificar sessão:",
            erro
          );

          if (ativo) {
            router.replace("/");
          }
        }
      }

      verificarSessao();

      return () => {
        ativo = false;
      };
    }, [])
  );

  // ENCERRAR SESSÃO
  async function sair() {
    if (saindo) return;

    setSaindo(true);

    try {
      await encerrarSessao();

      router.replace("/");
    } catch {
      Alert.alert(
        "Erro",
        "Não foi possível encerrar sua sessão."
      );
    } finally {
      setSaindo(false);
    }
  }

  // TELA DE CARREGAMENTO
  if (verificandoSessao) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.telaCarregamento}>
          <ActivityIndicator
            size="large"
            color="#A855F7"
          />

          <Text style={styles.textoCarregamento}>
            Verificando sua sessão...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.conteudo}>
        {/* CABEÇALHO */}
        <View style={styles.cabecalho}>
          <Text style={styles.logo}>
            Fit
            <Text style={styles.destaque}>
              Control
            </Text>
          </Text>

          <Pressable
            onPress={sair}
            disabled={saindo}
          >
            <Text style={styles.sair}>
              {saindo ? "Saindo..." : "Sair"}
            </Text>
          </Pressable>
        </View>

        {/* BOAS-VINDAS */}
        <Text style={styles.saudacao}>
          Bem-vindo ao FitControl!
        </Text>

        <Text style={styles.subtitulo}>
          Acompanhe sua rotina na academia.
        </Text>

        {/* CARD PRINCIPAL */}
        <View style={styles.cardDestaque}>
          <Text style={styles.cardEtiqueta}>
            ÁREA DO ALUNO
          </Text>

          <Text style={styles.cardTitulo}>
            Sua evolução começa aqui.
          </Text>

          <Text style={styles.cardDescricao}>
            Consulte seu plano, acompanhe seus treinos
            e visualize sua frequência.
          </Text>
        </View>

        {/* TÍTULO DO MENU */}
        <Text style={styles.secaoTitulo}>
          Minha academia
        </Text>

        {/* CARDS */}
        <View style={styles.grade}>
          {/* MEU PLANO */}
          <Pressable
            style={styles.card}
            onPress={() =>
              router.push("/meu-plano")
            }
          >
            <Text style={styles.icone}>
              ▣
            </Text>

            <Text style={styles.tituloCard}>
              Meu Plano
            </Text>

            <Text style={styles.textoCard}>
              Consulte seu plano e matrícula.
            </Text>
          </Pressable>

          {/* MEUS TREINOS */}
          <Pressable
            style={styles.card}
            onPress={() =>
              router.push("/meus-treinos")
            }
          >
            <Text style={styles.icone}>
              ◆
            </Text>

            <Text style={styles.tituloCard}>
              Meus Treinos
            </Text>

            <Text style={styles.textoCard}>
              Acompanhe seus exercícios.
            </Text>
          </Pressable>

          {/* MINHA PRESENÇA */}
          <Pressable
            style={styles.card}
            onPress={() =>
              router.push("/minha-presenca")
            }
          >
            <Text style={styles.icone}>
              ✓
            </Text>

            <Text style={styles.tituloCard}>
              Minha Presença
            </Text>

            <Text style={styles.textoCard}>
              Veja seu histórico de frequência.
            </Text>
          </Pressable>

          {/* MEU PERFIL */}
          <Pressable
            style={styles.card}
            onPress={() =>
              router.push("/meu-perfil")
            }
          >
            <Text style={styles.icone}>
              ◉
            </Text>

            <Text style={styles.tituloCard}>
              Meu Perfil
            </Text>

            <Text style={styles.textoCard}>
              Consulte seus dados pessoais.
            </Text>
          </Pressable>
        </View>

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

  telaCarregamento: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  textoCarregamento: {
    color: "#C4B5D6",
    fontSize: 14,
    marginTop: 15,
  },

  conteudo: {
    paddingHorizontal: 22,
    paddingTop: 35,
    paddingBottom: 40,
  },

  cabecalho: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 38,
  },

  logo: {
    fontSize: 27,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  destaque: {
    color: "#A855F7",
  },

  sair: {
    color: "#E9D5FF",
    fontWeight: "700",
    fontSize: 14,
  },

  saudacao: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  subtitulo: {
    color: "#B9A8CC",
    fontSize: 14,
    marginTop: 8,
    marginBottom: 28,
  },

  cardDestaque: {
    backgroundColor: "#7027B7",
    borderRadius: 22,
    padding: 24,
    marginBottom: 32,
  },

  cardEtiqueta: {
    color: "#E9D5FF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 12,
  },

  cardTitulo: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800",
    marginBottom: 10,
  },

  cardDescricao: {
    color: "#F3E8FF",
    fontSize: 14,
    lineHeight: 22,
  },

  secaoTitulo: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 18,
  },

  grade: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 14,
  },

  card: {
    width: "47%",
    minHeight: 160,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 17,
  },

  icone: {
    color: "#9333EA",
    fontSize: 29,
    fontWeight: "800",
    marginBottom: 15,
  },

  tituloCard: {
    color: "#21132F",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 8,
  },

  textoCard: {
    color: "#746B80",
    fontSize: 12,
    lineHeight: 18,
  },

  rodape: {
    color: "#A99BB9",
    fontSize: 12,
    textAlign: "center",
    marginTop: 40,
  },
});
