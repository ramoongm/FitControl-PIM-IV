
import {
    useCallback,
    useMemo,
    useState,
} from "react";

import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import {
    router,
    useFocusEffect,
} from "expo-router";

import {
    listarPagamentosAdmin,
    quitarPagamentoAdmin,
    type PagamentoAdmin,
} from "../services/admin-pagamentos";

// ==========================================
// FORMATAR VALOR EM REAIS
// ==========================================
function formatarMoeda(valor: number): string {
  return `R$ ${valor.toFixed(2).replace(".", ",")}`;
}

// ==========================================
// FORMATAR MÊS DE REFERÊNCIA
// ==========================================
function formatarMes(mes: string): string {
  if (!mes || !mes.includes("-")) {
    return "Não informado";
  }

  const [ano, numeroMes] = mes.split("-");

  return `${numeroMes}/${ano}`;
}

// ==========================================
// FORMATAR DATA
// ==========================================
function formatarData(data: string | null): string {
  if (!data) return "Não informada";

  const partes = data.slice(0, 10).split("-");

  if (partes.length !== 3) {
    return "Não informada";
  }

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// ==========================================
// MÉTODOS DE PAGAMENTO
// ==========================================
const METODOS_PAGAMENTO = [
  "Pix",
  "Dinheiro",
  "Cartão de crédito",
  "Cartão de débito",
  "Transferência",
];

// ==========================================
// TELA ADMINISTRATIVA
// ==========================================
export default function AdminPagamentosScreen() {
  const [pagamentos, setPagamentos] =
    useState<PagamentoAdmin[]>([]);

  const [pesquisa, setPesquisa] = useState("");

  const [carregando, setCarregando] =
    useState(true);

  const [atualizando, setAtualizando] =
    useState(false);

  const [erro, setErro] = useState("");

  const [pagamentoParaQuitar, setPagamentoParaQuitar] =
    useState<PagamentoAdmin | null>(null);

  const [metodoQuitacao, setMetodoQuitacao] =
    useState("");

  const [quitando, setQuitando] =
    useState(false);

  // ==========================================
  // CARREGAR PAGAMENTOS
  // ==========================================
  const carregarPagamentos = useCallback(
    async (atualizar = false) => {
      if (atualizar) {
        setAtualizando(true);
      } else {
        setCarregando(true);
      }

      setErro("");

      try {
        const dados = await listarPagamentosAdmin();

        setPagamentos(dados);
      } catch (error) {
        setErro(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar os pagamentos."
        );
      } finally {
        setCarregando(false);
        setAtualizando(false);
      }
    },
    []
  );

  // ==========================================
  // ATUALIZAR AO ABRIR A TELA
  // ==========================================
  useFocusEffect(
    useCallback(() => {
      carregarPagamentos();
    }, [carregarPagamentos])
  );

  // ==========================================
  // ABRIR QUITAÇÃO
  // ==========================================
  function abrirQuitacao(pagamento: PagamentoAdmin) {
    if (quitando) return;

    if (pagamento.status === "Pago") {
      Alert.alert(
        "Atenção",
        "Este pagamento já está quitado."
      );
      return;
    }

    setPagamentoParaQuitar(pagamento);
    setMetodoQuitacao("");
  }

  // ==========================================
  // FECHAR QUITAÇÃO
  // ==========================================
  function fecharQuitacao() {
    if (quitando) return;

    setPagamentoParaQuitar(null);
    setMetodoQuitacao("");
  }

  // ==========================================
  // CONFIRMAR QUITAÇÃO
  // ==========================================
  function confirmarQuitacao() {
    if (!pagamentoParaQuitar || quitando) {
      return;
    }

    if (!metodoQuitacao.trim()) {
      Alert.alert(
        "Atenção",
        "Selecione o método de pagamento."
      );
      return;
    }

    const pagamentoId =
      pagamentoParaQuitar.pagamentoId;

    const metodo = metodoQuitacao.trim();

    Alert.alert(
      "Confirmar quitação",
      "Deseja confirmar que este pagamento foi recebido?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Confirmar",
          onPress: async () => {
            setQuitando(true);

            try {
              await quitarPagamentoAdmin(
                pagamentoId,
                metodo
              );

              setPagamentoParaQuitar(null);
              setMetodoQuitacao("");

              await carregarPagamentos(true);

              Alert.alert(
                "Sucesso",
                "Pagamento quitado com sucesso!"
              );
            } catch (error) {
              Alert.alert(
                "Erro ao quitar pagamento",
                error instanceof Error
                  ? error.message
                  : "Não foi possível quitar o pagamento."
              );
            } finally {
              setQuitando(false);
            }
          },
        },
      ]
    );
  }

  // ==========================================
  // FILTRAR PAGAMENTOS
  // ==========================================
  const pagamentosFiltrados = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();

    if (!termo) return pagamentos;

    return pagamentos.filter((pagamento) => {
      const nome =
        pagamento.aluno?.nome?.toLowerCase() || "";

      const status =
        pagamento.status?.toLowerCase() || "";

      const mes = formatarMes(
        pagamento.mesReferencia
      );

      return (
        nome.includes(termo) ||
        status.includes(termo) ||
        mes.includes(termo) ||
        pagamento.mesReferencia.includes(termo) ||
        String(pagamento.matriculaId).includes(termo)
      );
    });
  }, [pagamentos, pesquisa]);

  // ==========================================
  // INDICADORES FINANCEIROS
  // ==========================================
  const totalPago = pagamentos
    .filter((p) => p.status === "Pago")
    .reduce((total, p) => total + p.valor, 0);

  const totalPendente = pagamentos
    .filter((p) => p.status === "Pendente")
    .reduce((total, p) => total + p.valor, 0);

  const totalAtrasado = pagamentos
    .filter((p) => p.status === "Atrasado")
    .reduce((total, p) => total + p.valor, 0);

  // ==========================================
  // RENDERIZAR PAGAMENTO
  // ==========================================
  function renderizarPagamento({
    item,
  }: {
    item: PagamentoAdmin;
  }) {
    const pago = item.status === "Pago";
    const atrasado = item.status === "Atrasado";

    return (
      <View style={styles.card}>
        <View style={styles.cardTopo}>
          <View style={styles.alunoInfo}>
            <Text style={styles.nomeAluno}>
              {item.aluno?.nome ||
                `Matrícula #${item.matriculaId}`}
            </Text>

            <Text style={styles.codigoMatricula}>
              Matrícula: {item.matriculaId}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              pago
                ? styles.statusPago
                : atrasado
                ? styles.statusAtrasado
                : styles.statusPendente,
            ]}
          >
            <Text
              style={[
                styles.statusTexto,
                pago
                  ? styles.textoPago
                  : atrasado
                  ? styles.textoAtrasado
                  : styles.textoPendente,
              ]}
            >
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.divisor} />

        <Text style={styles.label}>
          Valor
        </Text>

        <Text style={styles.valor}>
          {formatarMoeda(item.valor)}
        </Text>

        <Text style={styles.label}>
          Mês de referência
        </Text>

        <Text style={styles.detalhe}>
          {formatarMes(item.mesReferencia)}
        </Text>

        {pago && (
          <>
            <Text style={styles.label}>
              Data do pagamento
            </Text>

            <Text style={styles.detalhe}>
              {formatarData(item.dataPagamento)}
            </Text>

            <Text style={styles.label}>
              Método de pagamento
            </Text>

            <Text style={styles.detalhe}>
              {item.metodoPagamento ||
                "Não informado"}
            </Text>
          </>
        )}

        {!pago && (
          <Pressable
            style={styles.botaoQuitar}
            onPress={() => abrirQuitacao(item)}
            disabled={quitando}
          >
            <Text style={styles.botaoQuitarTexto}>
              Quitar pagamento
            </Text>
          </Pressable>
        )}
      </View>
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

          <Text style={styles.carregamentoTexto}>
            Carregando pagamentos...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // ==========================================
  // TELA PRINCIPAL
  // ==========================================
  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={pagamentosFiltrados}
        keyExtractor={(item) =>
          String(item.pagamentoId)
        }
        renderItem={renderizarPagamento}
        contentContainerStyle={styles.conteudo}
        refreshing={atualizando}
        onRefresh={() => carregarPagamentos(true)}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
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
              Pagamentos
            </Text>

            <Text style={styles.subtitulo}>
              Gerencie os pagamentos da academia.
            </Text>

            {/* INDICADORES */}
            <View style={styles.resumo}>
              <View style={styles.resumoCard}>
                <Text style={styles.resumoValor}>
                  {formatarMoeda(totalPago)}
                </Text>

                <Text style={styles.resumoLabel}>
                  Recebido
                </Text>
              </View>

              <View style={styles.resumoCard}>
                <Text style={styles.resumoValor}>
                  {formatarMoeda(totalPendente)}
                </Text>

                <Text style={styles.resumoLabel}>
                  Pendente
                </Text>
              </View>
            </View>

            <View style={styles.resumoAtrasado}>
              <Text style={styles.resumoAtrasadoTitulo}>
                Total em atraso
              </Text>

              <Text style={styles.resumoAtrasadoValor}>
                {formatarMoeda(totalAtrasado)}
              </Text>
            </View>

            {/* PESQUISA */}
            <TextInput
              style={styles.inputPesquisa}
              placeholder="Pesquisar aluno, mês ou status..."
              placeholderTextColor="#9F90B5"
              value={pesquisa}
              onChangeText={setPesquisa}
            />

            {/* CADASTRAR */}
            <Pressable
              style={styles.botaoNovo}
              onPress={() =>
                router.push(
                  "/admin-cadastrar-pagamento"
                )
              }
            >
              <Text style={styles.botaoNovoTexto}>
                + Cadastrar pagamento
              </Text>
            </Pressable>

            {/* ERRO */}
            {erro ? (
              <View style={styles.cardErro}>
                <Text style={styles.erroTexto}>
                  {erro}
                </Text>

                <Pressable
                  onPress={() =>
                    carregarPagamentos()
                  }
                >
                  <Text style={styles.tentarNovamente}>
                    Tentar novamente
                  </Text>
                </Pressable>
              </View>
            ) : null}

            <Text style={styles.secaoTitulo}>
              Histórico de pagamentos
            </Text>
          </View>
        }
        ListEmptyComponent={
          !erro ? (
            <View style={styles.vazio}>
              <Text style={styles.vazioTexto}>
                {pesquisa.trim()
                  ? "Nenhum pagamento encontrado."
                  : "Nenhum pagamento cadastrado."}
              </Text>
            </View>
          ) : undefined
        }
      />

      {/* =====================================
          MODAL DE QUITAÇÃO
          ===================================== */}
      <Modal
        visible={pagamentoParaQuitar !== null}
        transparent
        animationType="fade"
        onRequestClose={fecharQuitacao}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalConteudo}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.modalTitulo}>
                Quitar pagamento
              </Text>

              <Text style={styles.modalSubtitulo}>
                Confirme o recebimento do pagamento.
              </Text>

              {pagamentoParaQuitar && (
                <View style={styles.modalResumo}>
                  <Text style={styles.modalAluno}>
                    {pagamentoParaQuitar.aluno?.nome ||
                      `Matrícula #${pagamentoParaQuitar.matriculaId}`}
                  </Text>

                  <Text style={styles.modalDetalhe}>
                    Referência:{" "}
                    {formatarMes(
                      pagamentoParaQuitar.mesReferencia
                    )}
                  </Text>

                  <Text style={styles.modalValor}>
                    {formatarMoeda(
                      pagamentoParaQuitar.valor
                    )}
                  </Text>
                </View>
              )}

              <Text style={styles.modalLabel}>
                Método de pagamento
              </Text>

              <View style={styles.metodosContainer}>
                {METODOS_PAGAMENTO.map((metodo) => (
                  <Pressable
                    key={metodo}
                    style={[
                      styles.metodoBotao,
                      metodoQuitacao === metodo &&
                        styles.metodoSelecionado,
                    ]}
                    onPress={() =>
                      setMetodoQuitacao(metodo)
                    }
                    disabled={quitando}
                  >
                    <Text
                      style={[
                        styles.metodoTexto,
                        metodoQuitacao === metodo &&
                          styles.metodoTextoSelecionado,
                      ]}
                    >
                      {metodo}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Pressable
                style={[
                  styles.botaoConfirmar,
                  quitando &&
                    styles.botaoDesabilitado,
                ]}
                onPress={confirmarQuitacao}
                disabled={quitando}
              >
                {quitando ? (
                  <ActivityIndicator
                    color="#FFFFFF"
                  />
                ) : (
                  <Text
                    style={styles.botaoConfirmarTexto}
                  >
                    Confirmar quitação
                  </Text>
                )}
              </Pressable>

              <Pressable
                style={styles.botaoCancelar}
                onPress={fecharQuitacao}
                disabled={quitando}
              >
                <Text style={styles.botaoCancelarTexto}>
                  Cancelar
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    alignItems: "center",
    justifyContent: "center",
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
    marginBottom: 12,
  },

  resumoCard: {
    flex: 1,
    backgroundColor: "#281B3D",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
  },

  resumoValor: {
    color: "#C084FC",
    fontSize: 17,
    fontWeight: "bold",
  },

  resumoLabel: {
    color: "#D8C7EA",
    fontSize: 12,
    marginTop: 7,
  },

  resumoAtrasado: {
    backgroundColor: "#3B1D36",
    borderRadius: 14,
    padding: 16,
    marginBottom: 22,
  },

  resumoAtrasadoTitulo: {
    color: "#FBCFE8",
    fontSize: 13,
  },

  resumoAtrasadoValor: {
    color: "#FDA4AF",
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 5,
  },

  inputPesquisa: {
    backgroundColor: "#281B3D",
    borderRadius: 12,
    padding: 15,
    color: "#FFFFFF",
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
    justifyContent: "space-between",
    alignItems: "center",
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

  codigoMatricula: {
    color: "#746B80",
    fontSize: 12,
    marginTop: 5,
  },

  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },

  statusPago: {
    backgroundColor: "#DCFCE7",
  },

  statusPendente: {
    backgroundColor: "#FEF3C7",
  },

  statusAtrasado: {
    backgroundColor: "#FEE2E2",
  },

  statusTexto: {
    fontSize: 12,
    fontWeight: "bold",
  },

  textoPago: {
    color: "#166534",
  },

  textoPendente: {
    color: "#92400E",
  },

  textoAtrasado: {
    color: "#991B1B",
  },

  divisor: {
    height: 1,
    backgroundColor: "#EEE7F5",
    marginVertical: 15,
  },

  label: {
    color: "#746B80",
    fontSize: 12,
    marginTop: 12,
    marginBottom: 4,
  },

  valor: {
    color: "#21132F",
    fontSize: 22,
    fontWeight: "bold",
  },

  detalhe: {
    color: "#21132F",
    fontSize: 14,
    fontWeight: "600",
  },

  botaoQuitar: {
    backgroundColor: "#EDE9FE",
    borderRadius: 10,
    padding: 13,
    alignItems: "center",
    marginTop: 20,
  },

  botaoQuitarTexto: {
    color: "#6D28D9",
    fontWeight: "bold",
  },

  cardErro: {
    backgroundColor: "#3B1D36",
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
  },

  erroTexto: {
    color: "#FCA5A5",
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
  },

  // ========================================
  // MODAL DE QUITAÇÃO
  // ========================================
  modalFundo: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    justifyContent: "center",
    padding: 20,
  },

  modalConteudo: {
    backgroundColor: "#211630",
    borderRadius: 18,
    padding: 22,
    maxHeight: "85%",
  },

  modalTitulo: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 8,
  },

  modalSubtitulo: {
    color: "#B9A9CD",
    fontSize: 14,
    marginBottom: 20,
  },

  modalResumo: {
    backgroundColor: "#382253",
    borderRadius: 12,
    padding: 16,
    marginBottom: 22,
  },

  modalAluno: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  modalDetalhe: {
    color: "#D8C7EA",
    fontSize: 13,
    marginTop: 8,
  },

  modalValor: {
    color: "#D8B4FE",
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 12,
  },

  modalLabel: {
    color: "#E9D5FF",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 12,
  },

  metodosContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 25,
  },

  metodoBotao: {
    backgroundColor: "#382253",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },

  metodoSelecionado: {
    backgroundColor: "#7944D9",
  },

  metodoTexto: {
    color: "#D8C7EA",
    fontSize: 13,
  },

  metodoTextoSelecionado: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  botaoConfirmar: {
    backgroundColor: "#7944D9",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },

  botaoConfirmarTexto: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },

  botaoCancelar: {
    padding: 15,
    alignItems: "center",
    marginTop: 10,
  },

  botaoCancelarTexto: {
    color: "#C4B5D6",
    fontSize: 14,
  },

  botaoDesabilitado: {
    opacity: 0.6,
  },
});
