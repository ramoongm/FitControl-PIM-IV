
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
    listarPlanosAdmin,
    type PlanoAdmin,
} from "../services/admin-planos";

import {
    obterTipoUsuario,
    obterToken,
} from "../services/auth";

export default function AdminPlanos() {
  const [planos, setPlanos] = useState<PlanoAdmin[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState("");

  const carregarPlanos = useCallback(async () => {
    try {
      setErro("");

      const dados = await listarPlanosAdmin();

      setPlanos(
        [...dados].sort((a, b) => a.planoId - b.planoId)
      );
    } catch (error) {
      const mensagem =
        error instanceof Error
          ? error.message
          : "Não foi possível carregar os planos.";

      setErro(mensagem);
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function iniciar() {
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
          await carregarPlanos();
        } catch (error) {
          if (!ativo) return;

          setErro(
            error instanceof Error
              ? error.message
              : "Não foi possível verificar sua sessão."
          );

          setCarregando(false);
        }
      }

      iniciar();

      return () => {
        ativo = false;
      };
    }, [carregarPlanos])
  );

  function atualizar() {
    setAtualizando(true);
    carregarPlanos();
  }

  function formatarValor(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarDuracao(meses: number) {
    return meses === 1 ? "1 mês" : `${meses} meses`;
  }

  function abrirEdicao(planoId: number) {
    router.push({
      pathname: "/admin-editar-plano",
      params: {
        id: String(planoId),
      },
    });
  }

  const total = planos.length;

  const ativos = planos.filter(
    (plano) => plano.ativo
  ).length;

  const inativos = total - ativos;

  function renderizarPlano({
    item,
  }: {
    item: PlanoAdmin;
  }) {
    return (
      <View style={styles.cardPlano}>
        <View style={styles.linha}>
          <Text style={styles.nomePlano}>
            {item.nome}
          </Text>

          <Text
            style={[
              styles.status,
              item.ativo
                ? styles.statusAtivo
                : styles.statusInativo,
            ]}
          >
            {item.ativo ? "● Ativo" : "● Inativo"}
          </Text>
        </View>

        <Text style={styles.duracao}>
          {formatarDuracao(item.duracaoMeses)}
        </Text>

        <Text style={styles.valor}>
          {formatarValor(item.valor)}
        </Text>

        {/* BOTÃO EDITAR PLANO */}
        <Pressable
          style={styles.botaoEditar}
          onPress={() => abrirEdicao(item.planoId)}
        >
          <Text style={styles.textoEditar}>
            ✏️ Editar plano
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* CABEÇALHO */}
      <View style={styles.cabecalho}>
        <Pressable
          onPress={() => router.back()}
          style={styles.botaoVoltar}
        >
          <Text style={styles.textoVoltar}>
            ‹ Voltar
          </Text>
        </Pressable>

        <Text style={styles.subtitulo}>
          FITCONTROL ADMIN
        </Text>

        <Text style={styles.titulo}>
          Gerenciar Planos
        </Text>

        <Text style={styles.descricao}>
          Consulte, cadastre e edite os planos da academia.
        </Text>
      </View>

      {/* INDICADORES */}
      <View style={styles.resumo}>
        <View style={styles.cardResumo}>
          <Text style={styles.numeroResumo}>
            {total}
          </Text>

          <Text style={styles.legendaResumo}>
            Total
          </Text>
        </View>

        <View style={styles.cardResumo}>
          <Text style={styles.numeroResumo}>
            {ativos}
          </Text>

          <Text style={styles.legendaResumo}>
            Ativos
          </Text>
        </View>

        <View style={styles.cardResumo}>
          <Text style={styles.numeroResumo}>
            {inativos}
          </Text>

          <Text style={styles.legendaResumo}>
            Inativos
          </Text>
        </View>
      </View>

      {/* LISTAGEM */}
      <View style={styles.conteudo}>
        <View style={styles.linhaTitulo}>
          <Text style={styles.tituloSecao}>
            Planos cadastrados
          </Text>

          <Pressable onPress={atualizar}>
            <Text style={styles.atualizar}>
              Atualizar
            </Text>
          </Pressable>
        </View>

        {carregando ? (
          <View style={styles.centralizado}>
            <ActivityIndicator
              size="large"
              color="#A855F7"
            />

            <Text style={styles.mensagem}>
              Carregando planos...
            </Text>
          </View>
        ) : erro ? (
          <View style={styles.centralizado}>
            <Text style={styles.mensagemErro}>
              {erro}
            </Text>

            <Pressable
              style={styles.botaoTentar}
              onPress={() => {
                setCarregando(true);
                carregarPlanos();
              }}
            >
              <Text style={styles.textoBotao}>
                Tentar novamente
              </Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={planos}
            keyExtractor={(item) =>
              item.planoId.toString()
            }
            renderItem={renderizarPlano}
            contentContainerStyle={styles.lista}
            refreshControl={
              <RefreshControl
                refreshing={atualizando}
                onRefresh={atualizar}
                tintColor="#A855F7"
              />
            }
            ListEmptyComponent={
              <Text style={styles.mensagem}>
                Nenhum plano cadastrado.
              </Text>
            }
          />
        )}

        {/* BOTÃO CADASTRAR PLANO */}
        <Pressable
          style={styles.botaoCadastrar}
          onPress={() =>
            router.push("/admin-cadastrar-plano")
          }
        >
          <Text style={styles.textoBotao}>
            + Cadastrar plano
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
    padding: 22,
    backgroundColor: "#211333",
  },

  botaoVoltar: {
    marginBottom: 18,
  },

  textoVoltar: {
    color: "#D8B4FE",
    fontSize: 16,
    fontWeight: "600",
  },

  subtitulo: {
    color: "#C4A0F5",
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 8,
  },

  titulo: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "bold",
  },

  descricao: {
    color: "#C9B9DE",
    fontSize: 13,
    marginTop: 8,
  },

  resumo: {
    flexDirection: "row",
    padding: 14,
    gap: 10,
  },

  cardResumo: {
    flex: 1,
    backgroundColor: "#302044",
    borderRadius: 14,
    padding: 15,
    alignItems: "center",
  },

  numeroResumo: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "bold",
  },

  legendaResumo: {
    color: "#D7C8EB",
    fontSize: 12,
    marginTop: 4,
  },

  conteudo: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },

  linhaTitulo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 14,
  },

  tituloSecao: {
    color: "#FFFFFF",
    fontSize: 18,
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

  cardPlano: {
    backgroundColor: "#281B3D",
    borderRadius: 16,
    padding: 18,
  },

  linha: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  nomePlano: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    flex: 1,
  },

  status: {
    fontSize: 12,
    fontWeight: "600",
  },

  statusAtivo: {
    color: "#86EFAC",
  },

  statusInativo: {
    color: "#FCA5A5",
  },

  duracao: {
    color: "#C9B9DE",
    fontSize: 14,
    marginTop: 12,
  },

  valor: {
    color: "#D8B4FE",
    fontSize: 23,
    fontWeight: "bold",
    marginTop: 8,
  },

  botaoEditar: {
    backgroundColor: "#49315F",
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
    marginTop: 18,
  },

  textoEditar: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  centralizado: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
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
