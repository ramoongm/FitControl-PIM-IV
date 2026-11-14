
import {
    useCallback,
    useMemo,
    useState,
} from "react";

import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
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

import { SafeAreaView } from "react-native-safe-area-context";

import {
    listarMatriculasAdmin,
    type MatriculaAluno,
} from "../services/matriculas";

import {
    cadastrarPagamentoAdmin,
    type StatusPagamento,
} from "../services/admin-pagamentos";

// ==========================================
// FORMATAR VALOR
// ==========================================
function formatarMoeda(valor: number): string {
  return `R$ ${valor.toFixed(2).replace(".", ",")}`;
}

// ==========================================
// OBTER MÊS ATUAL
// ==========================================
function obterMesAtual(): string {
  const hoje = new Date();

  const ano = hoje.getFullYear();

  const mes = String(
    hoje.getMonth() + 1
  ).padStart(2, "0");

  return `${ano}-${mes}`;
}

// ==========================================
// TELA DE CADASTRO
// ==========================================
export default function AdminCadastrarPagamentoScreen() {
  const [matriculas, setMatriculas] =
    useState<MatriculaAluno[]>([]);

  const [matriculaId, setMatriculaId] =
    useState<number | null>(null);

  const [valor, setValor] = useState("");

  const [mesReferencia, setMesReferencia] =
    useState(obterMesAtual());

  const [status, setStatus] =
    useState<StatusPagamento>("Pendente");

  const [metodoPagamento, setMetodoPagamento] =
    useState("");

  const [mostrarMatriculas, setMostrarMatriculas] =
    useState(false);

  const [carregando, setCarregando] =
    useState(true);

  const [salvando, setSalvando] =
    useState(false);

  const [erro, setErro] = useState("");

  // ==========================================
  // CARREGAR MATRÍCULAS
  // ==========================================
  const carregarMatriculas = useCallback(async () => {
    setCarregando(true);
    setErro("");

    try {
      const dados = await listarMatriculasAdmin();

      setMatriculas(dados);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar as matrículas."
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarMatriculas();
    }, [carregarMatriculas])
  );

  // ==========================================
  // MATRÍCULAS DISPONÍVEIS
  // ==========================================
  const matriculasDisponiveis = useMemo(() => {
    return matriculas.filter(
      (matricula) =>
        matricula.status.trim().toLowerCase() ===
        "ativa"
    );
  }, [matriculas]);

  // ==========================================
  // MATRÍCULA SELECIONADA
  // ==========================================
  const matriculaSelecionada = useMemo(() => {
    return matriculasDisponiveis.find(
      (matricula) =>
        matricula.matriculaId === matriculaId
    );
  }, [matriculasDisponiveis, matriculaId]);

  // ==========================================
  // SELECIONAR MATRÍCULA
  // ==========================================
  function selecionarMatricula(
    matricula: MatriculaAluno
  ) {
    setMatriculaId(matricula.matriculaId);

    setMostrarMatriculas(false);

    if (
      matricula.plano &&
      matricula.plano.valor > 0
    ) {
      setValor(
        matricula.plano.valor.toFixed(2).replace(".", ",")
      );
    } else {
      setValor("");
    }
  }

  // ==========================================
  // SALVAR PAGAMENTO
  // ==========================================
  async function salvarPagamento() {
    if (salvando) return;

    if (!matriculaSelecionada) {
      Alert.alert(
        "Atenção",
        "Selecione uma matrícula."
      );
      return;
    }

    const valorNumerico = Number(
      valor.trim().replace(/\./g, "").replace(",", ".")
    );

    if (
      !Number.isFinite(valorNumerico) ||
      valorNumerico <= 0
    ) {
      Alert.alert(
        "Atenção",
        "Informe um valor válido maior que zero."
      );
      return;
    }

    if (
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(
        mesReferencia.trim()
      )
    ) {
      Alert.alert(
        "Atenção",
        "Informe o mês no formato AAAA-MM."
      );
      return;
    }

    if (
      status === "Pago" &&
      !metodoPagamento.trim()
    ) {
      Alert.alert(
        "Atenção",
        "Informe o método de pagamento."
      );
      return;
    }

    setSalvando(true);

    try {
      await cadastrarPagamentoAdmin({
        matriculaId: matriculaSelecionada.matriculaId,
        valor: valorNumerico,
        mesReferencia: mesReferencia.trim(),
        status,
        metodoPagamento:
          status === "Pago"
            ? metodoPagamento.trim()
            : "",
      });

      Alert.alert(
        "Sucesso",
        "Pagamento cadastrado com sucesso!",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Erro ao cadastrar pagamento",
        error instanceof Error
          ? error.message
          : "Não foi possível cadastrar o pagamento."
      );
    } finally {
      setSalvando(false);
    }
  }

  // ==========================================
  // CARREGAMENTO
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
            Carregando matrículas...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.conteudo}
          keyboardShouldPersistTaps="handled"
        >
          {/* VOLTAR */}
          <Pressable
            onPress={() => router.back()}
            style={styles.voltar}
          >
            <Text style={styles.voltarTexto}>
              ← Voltar
            </Text>
          </Pressable>

          {/* CABEÇALHO */}
          <Text style={styles.titulo}>
            Novo pagamento
          </Text>

          <Text style={styles.subtitulo}>
            Registre um pagamento de matrícula.
          </Text>

          {/* ERRO */}
          {erro ? (
            <View style={styles.cardErro}>
              <Text style={styles.erroTexto}>
                {erro}
              </Text>

              <Pressable
                onPress={carregarMatriculas}
              >
                <Text style={styles.tentarNovamente}>
                  Tentar novamente
                </Text>
              </Pressable>
            </View>
          ) : null}

          {/* MATRÍCULA */}
          <Text style={styles.label}>
            Aluno / Matrícula
          </Text>

          <Pressable
            style={styles.seletor}
            onPress={() =>
              setMostrarMatriculas(
                !mostrarMatriculas
              )
            }
          >
            <Text style={styles.seletorTexto}>
              {matriculaSelecionada
                ? `${matriculaSelecionada.aluno?.nome || "Aluno"} - Matrícula #${matriculaSelecionada.matriculaId}`
                : "Selecionar matrícula"}
            </Text>

            <Text style={styles.seta}>
              {mostrarMatriculas ? "▲" : "▼"}
            </Text>
          </Pressable>

          {mostrarMatriculas && (
            <View style={styles.listaMatriculas}>
              {matriculasDisponiveis.length === 0 ? (
                <Text style={styles.semMatriculas}>
                  Nenhuma matrícula ativa encontrada.
                </Text>
              ) : (
                matriculasDisponiveis.map(
                  (matricula) => (
                    <Pressable
                      key={matricula.matriculaId}
                      style={styles.opcaoMatricula}
                      onPress={() =>
                        selecionarMatricula(matricula)
                      }
                    >
                      <Text style={styles.opcaoNome}>
                        {matricula.aluno?.nome ||
                          `Aluno #${matricula.alunoId}`}
                      </Text>

                      <Text style={styles.opcaoDetalhe}>
                        Matrícula #{matricula.matriculaId}
                      </Text>

                      <Text style={styles.opcaoDetalhe}>
                        {matricula.plano?.nome ||
                          "Plano não informado"}
                      </Text>
                    </Pressable>
                  )
                )
              )}
            </View>
          )}

          {/* PLANO SELECIONADO */}
          {matriculaSelecionada && (
            <View style={styles.cardPlano}>
              <Text style={styles.cardPlanoTitulo}>
                Plano contratado
              </Text>

              <Text style={styles.cardPlanoNome}>
                {matriculaSelecionada.plano?.nome ||
                  "Não informado"}
              </Text>

              <Text style={styles.cardPlanoValor}>
                {matriculaSelecionada.plano
                  ? formatarMoeda(
                      matriculaSelecionada.plano.valor
                    )
                  : "Valor não informado"}
              </Text>
            </View>
          )}

          {/* VALOR */}
          <Text style={styles.label}>
            Valor do pagamento (R$)
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Ex.: 99,90"
            placeholderTextColor="#9F90B5"
            keyboardType="decimal-pad"
            value={valor}
            onChangeText={setValor}
          />

          {/* MÊS DE REFERÊNCIA */}
          <Text style={styles.label}>
            Mês de referência
          </Text>

          <TextInput
            style={styles.input}
            placeholder="AAAA-MM"
            placeholderTextColor="#9F90B5"
            value={mesReferencia}
            onChangeText={setMesReferencia}
            maxLength={7}
            keyboardType="numbers-and-punctuation"
          />

          {/* STATUS */}
          <Text style={styles.label}>
            Status do pagamento
          </Text>

          <View style={styles.statusContainer}>
            {(
              ["Pendente", "Pago", "Atrasado"] as
                StatusPagamento[]
            ).map((opcao) => (
              <Pressable
                key={opcao}
                style={[
                  styles.statusBotao,
                  status === opcao &&
                    styles.statusBotaoSelecionado,
                ]}
                onPress={() => setStatus(opcao)}
              >
                <Text
                  style={[
                    styles.statusTexto,
                    status === opcao &&
                      styles.statusTextoSelecionado,
                  ]}
                >
                  {opcao}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* MÉTODO DE PAGAMENTO */}
          {status === "Pago" && (
            <>
              <Text style={styles.label}>
                Método de pagamento
              </Text>

              <View style={styles.metodosContainer}>
                {[
                  "Pix",
                  "Dinheiro",
                  "Cartão de crédito",
                  "Cartão de débito",
                  "Transferência",
                ].map((metodo) => (
                  <Pressable
                    key={metodo}
                    style={[
                      styles.metodoBotao,
                      metodoPagamento === metodo &&
                        styles.metodoSelecionado,
                    ]}
                    onPress={() =>
                      setMetodoPagamento(metodo)
                    }
                  >
                    <Text
                      style={[
                        styles.metodoTexto,
                        metodoPagamento === metodo &&
                          styles.metodoTextoSelecionado,
                      ]}
                    >
                      {metodo}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          {/* SALVAR */}
          <Pressable
            style={[
              styles.botaoSalvar,
              salvando && styles.botaoDesabilitado,
            ]}
            onPress={salvarPagamento}
            disabled={salvando}
          >
            {salvando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoSalvarTexto}>
                Salvar pagamento
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ==========================================
// ESTILOS
// ==========================================
const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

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
    justifyContent: "center",
    alignItems: "center",
  },

  textoCarregamento: {
    color: "#C4B5D6",
    marginTop: 15,
  },

  voltar: {
    marginTop: 12,
    marginBottom: 22,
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
    marginBottom: 25,
  },

  label: {
    color: "#E9D5FF",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 18,
    marginBottom: 9,
  },

  seletor: {
    backgroundColor: "#281B3D",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  seletorTexto: {
    color: "#FFFFFF",
    fontSize: 14,
    flex: 1,
  },

  seta: {
    color: "#C084FC",
    marginLeft: 10,
  },

  listaMatriculas: {
    backgroundColor: "#211630",
    borderRadius: 12,
    marginTop: 8,
    overflow: "hidden",
  },

  opcaoMatricula: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#3B2A51",
  },

  opcaoNome: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
  },

  opcaoDetalhe: {
    color: "#B9A9CD",
    fontSize: 12,
    marginTop: 5,
  },

  semMatriculas: {
    color: "#B9A9CD",
    padding: 15,
  },

  cardPlano: {
    backgroundColor: "#382253",
    borderRadius: 12,
    padding: 16,
    marginTop: 15,
  },

  cardPlanoTitulo: {
    color: "#C4B5FD",
    fontSize: 12,
    marginBottom: 8,
  },

  cardPlanoNome: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  cardPlanoValor: {
    color: "#D8B4FE",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 8,
  },

  input: {
    backgroundColor: "#281B3D",
    borderRadius: 12,
    padding: 15,
    color: "#FFFFFF",
    fontSize: 15,
  },

  statusContainer: {
    flexDirection: "row",
    gap: 9,
  },

  statusBotao: {
    flex: 1,
    backgroundColor: "#281B3D",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },

  statusBotaoSelecionado: {
    backgroundColor: "#7944D9",
  },

  statusTexto: {
    color: "#C4B5D6",
    fontSize: 13,
    fontWeight: "600",
  },

  statusTextoSelecionado: {
    color: "#FFFFFF",
  },

  metodosContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },

  metodoBotao: {
    backgroundColor: "#281B3D",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },

  metodoSelecionado: {
    backgroundColor: "#7944D9",
  },

  metodoTexto: {
    color: "#C4B5D6",
    fontSize: 13,
  },

  metodoTextoSelecionado: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  botaoSalvar: {
    backgroundColor: "#7944D9",
    borderRadius: 12,
    padding: 17,
    alignItems: "center",
    marginTop: 35,
  },

  botaoSalvarTexto: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  botaoDesabilitado: {
    opacity: 0.6,
  },

  cardErro: {
    backgroundColor: "#3B1D36",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },

  erroTexto: {
    color: "#FCA5A5",
  },

  tentarNovamente: {
    color: "#E9D5FF",
    fontWeight: "bold",
    marginTop: 10,
  },
});
