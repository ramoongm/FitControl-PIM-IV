
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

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
    encerrarSessao,
    obterNome,
    obterTipoUsuario,
    obterToken,
} from "../services/auth";

// ==========================================
// TIPAGEM DOS MÓDULOS
// ==========================================
type ItemMenu = {
  titulo: string;
  descricao: string;
  icone: string;
};

// ==========================================
// MENU ADMINISTRATIVO
// ==========================================
const menu: ItemMenu[] = [
  {
    titulo: "Alunos",
    descricao: "Gerenciar cadastros",
    icone: "👥",
  },
  {
    titulo: "Planos",
    descricao: "Planos da academia",
    icone: "💳",
  },
  {
    titulo: "Matrículas",
    descricao: "Gerenciar matrículas",
    icone: "📋",
  },
  {
    titulo: "Treinos",
    descricao: "Fichas de treino",
    icone: "🏋️",
  },
  {
    titulo: "Presenças",
    descricao: "Controle de frequência",
    icone: "📅",
  },
  {
    titulo: "Pagamentos",
    descricao: "Controle financeiro",
    icone: "💰",
  },
  {
    titulo: "Professores",
    descricao: "Equipe da academia",
    icone: "👨‍🏫",
  },
  {
    titulo: "Relatórios",
    descricao: "Indicadores e análises",
    icone: "📊",
  },
];

// ==========================================
// DASHBOARD ADMINISTRATIVO
// ==========================================
export default function AdminDashboardScreen() {
  const [nome, setNome] = useState("Administrador");
  const [carregando, setCarregando] = useState(true);
  const [saindo, setSaindo] = useState(false);

  // ==========================================
  // VERIFICAR ACESSO ADMINISTRATIVO
  // ==========================================
  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function verificarAcesso() {
        setCarregando(true);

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

          const nomeUsuario = await obterNome();

          if (ativo) {
            setNome(nomeUsuario || "Administrador");
          }
        } catch {
          if (ativo) {
            router.replace("/");
          }
        } finally {
          if (ativo) {
            setCarregando(false);
          }
        }
      }

      verificarAcesso();

      return () => {
        ativo = false;
      };
    }, [])
  );

  // ==========================================
  // ENCERRAR SESSÃO
  // ==========================================
  async function sair() {
    if (saindo) return;

    setSaindo(true);

    try {
      await encerrarSessao();

      router.replace("/");
    } catch {
      Alert.alert(
        "Erro",
        "Não foi possível encerrar a sessão."
      );
    } finally {
      setSaindo(false);
    }
  }

  // ==========================================
  // ABRIR MÓDULOS ADMINISTRATIVOS
  // ==========================================
  function abrirModulo(titulo: string) {
    // ALUNOS
    if (titulo === "Alunos") {
      router.push("/admin-alunos");
      return;
    }

    // PLANOS
    if (titulo === "Planos") {
      router.push("/admin-planos");
      return;
    }

    // MATRÍCULAS
    if (titulo === "Matrículas") {
      router.push("/admin-matriculas");
      return;
    }

    // TREINOS
    if (titulo === "Treinos") {
      router.push("/admin-treinos");
      return;
    }

    // PRESENÇAS
    if (titulo === "Presenças") {
      router.push("/admin-presencas");
      return;
    }

    // PAGAMENTOS
    if (titulo === "Pagamentos") {
      router.push("/admin-pagamentos");
      return;
    }

    // PROFESSORES
    if (titulo === "Professores") {
      router.push("/admin-professores");
      return;
    }

    // RELATÓRIOS
    if (titulo === "Relatórios") {
      router.push("/admin-relatorios");
      return;
    }

    // MÓDULOS AINDA NÃO IMPLEMENTADOS
    Alert.alert(
      titulo,
      `Vamos desenvolver o módulo ${titulo} na próxima etapa.`
    );
  }

  // ==========================================
  // TELA DE CARREGAMENTO
  // ==========================================
  if (carregando) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.carregamento}>
          <ActivityIndicator
            size="large"
            color="#A855F7"
          />

          <Text style={styles.textoCarregamento}>
            Verificando acesso administrativo...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // ==========================================
  // DASHBOARD ADMINISTRATIVO
  // ==========================================
  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "bottom"]}
    >
      <ScrollView
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
      >
        {/* CABEÇALHO */}
        <View style={styles.cabecalho}>
          <Text style={styles.logo}>
            Fit
            <Text style={styles.logoDestaque}>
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

        {/* SAUDAÇÃO */}
        <Text style={styles.saudacao}>
          Olá, {nome}!
        </Text>

        <Text style={styles.subtitulo}>
          Bem-vindo ao painel administrativo.
        </Text>

        {/* DESTAQUE */}
        <View style={styles.cardDestaque}>
          <Text style={styles.etiqueta}>
            PAINEL ADMINISTRATIVO
          </Text>

          <Text style={styles.tituloDestaque}>
            Gestão da academia
          </Text>

          <Text style={styles.descricaoDestaque}>
            Organize alunos, matrículas, treinos,
            pagamentos e acompanhe a operação
            do FitControl.
          </Text>
        </View>

        {/* GERENCIAMENTO */}
        <Text style={styles.secaoTitulo}>
          Gerenciamento
        </Text>

        <View style={styles.grade}>
          {menu.map((item) => (
            <Pressable
              key={item.titulo}
              style={styles.card}
              onPress={() =>
                abrirModulo(item.titulo)
              }
            >
              <Text style={styles.icone}>
                {item.icone}
              </Text>

              <Text style={styles.tituloCard}>
                {item.titulo}
              </Text>

              <Text style={styles.descricaoCard}>
                {item.descricao}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* RODAPÉ */}
        <Text style={styles.rodape}>
          FitControl Admin • 2026
        </Text>
      </ScrollView>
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
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 40,
  },

  carregamento: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  textoCarregamento: {
    color: "#C4B5D6",
    marginTop: 15,
  },

  cabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 35,
  },

  logo: {
    fontSize: 27,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  logoDestaque: {
    color: "#A855F7",
  },

  sair: {
    color: "#E9D5FF",
    fontSize: 14,
    fontWeight: "700",
  },

  saudacao: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
  },

  subtitulo: {
    color: "#B9A8CC",
    fontSize: 14,
    marginTop: 9,
    marginBottom: 27,
  },

  cardDestaque: {
    backgroundColor: "#7027B7",
    borderRadius: 22,
    padding: 25,
    marginBottom: 32,
  },

  etiqueta: {
    color: "#E9D5FF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.3,
    marginBottom: 13,
  },

  tituloDestaque: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 11,
  },

  descricaoDestaque: {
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
    minHeight: 155,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 17,
  },

  icone: {
    fontSize: 27,
    marginBottom: 14,
  },

  tituloCard: {
    color: "#21132F",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 8,
  },

  descricaoCard: {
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
