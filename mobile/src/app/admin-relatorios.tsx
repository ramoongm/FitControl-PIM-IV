
import {
    useCallback,
    useState,
} from "react";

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
    router,
    useFocusEffect,
} from "expo-router";

import {
    consultarRelatorioGeralAdmin,
    type RelatorioGeralAdmin,
} from "../services/admin-relatorios";

// ==========================================
// FORMATAR MOEDA
// ==========================================
function formatarMoeda(valor: number): string {
  return `R$ ${valor.toFixed(2).replace(".", ",")}`;
}

// ==========================================
// COMPONENTE DE INDICADOR
// ==========================================
function Indicador({
  titulo,
  valor,
}: {
  titulo: string;
  valor: string | number;
}) {
  return (
    <View style={styles.indicador}>
      <Text style={styles.indicadorValor}>
        {valor}
      </Text>
      <Text style={styles.indicadorTitulo}>
        {titulo}
      </Text>
    </View>
  );
}

// ==========================================
// COMPONENTE DE GRÁFICO DE BARRAS
// ==========================================
function Barra({
  titulo,
  valor,
  total,
  cor,
}: {
  titulo: string;
  valor: number;
  total: number;
  cor: string;
}) {
  const percentual =
    total > 0 ? (valor / total) * 100 : 0;

  return (
    <View style={styles.barraContainer}>
      <View style={styles.barraTopo}>
        <Text style={styles.barraTitulo}>
          {titulo}
        </Text>

        <Text style={styles.barraValor}>
          {valor}
        </Text>
      </View>

      <View style={styles.barraFundo}>
        <View
          style={[
            styles.barraPreenchimento,
            {
              width: `${Math.min(
                100,
                Math.max(0, percentual)
              )}%`,
              backgroundColor: cor,
            },
          ]}
        />
      </View>
    </View>
  );
}

// ==========================================
// TELA DE RELATÓRIOS
// ==========================================
export default function AdminRelatoriosScreen() {
  const [relatorio, setRelatorio] =
    useState<RelatorioGeralAdmin | null>(null);

  const [carregando, setCarregando] =
    useState(true);

  const [atualizando, setAtualizando] =
    useState(false);

  const [erro, setErro] = useState("");

  // ==========================================
  // CARREGAR RELATÓRIO
  // ==========================================
  const carregarRelatorio = useCallback(
    async (atualizar = false) => {
      if (atualizar) {
        setAtualizando(true);
      } else {
        setCarregando(true);
      }

      setErro("");

      try {
        const dados =
          await consultarRelatorioGeralAdmin();

        setRelatorio(dados);
      } catch (error) {
        setErro(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar o relatório."
        );
      } finally {
        setCarregando(false);
        setAtualizando(false);
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      carregarRelatorio();
    }, [carregarRelatorio])
  );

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
          <Text style={styles.carregamentoTexto}>
            Carregando relatórios...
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
      <ScrollView
        contentContainerStyle={styles.conteudo}
      >
        <Pressable
          onPress={() => router.back()}
          style={styles.voltar}
        >
          <Text style={styles.voltarTexto}>
            ← Voltar
          </Text>
        </Pressable>

        <Text style={styles.titulo}>
          Relatórios
        </Text>

        <Text style={styles.subtitulo}>
          Acompanhe os indicadores da academia.
        </Text>

        <Pressable
          style={styles.botaoAtualizar}
          onPress={() => carregarRelatorio(true)}
          disabled={atualizando}
        >
          <Text style={styles.botaoAtualizarTexto}>
            {atualizando
              ? "Atualizando..."
              : "↻ Atualizar relatório"}
          </Text>
        </Pressable>

        {erro ? (
          <View style={styles.cardErro}>
            <Text style={styles.erroTexto}>
              {erro}
            </Text>

            <Pressable
              onPress={() => carregarRelatorio(true)}
            >
              <Text style={styles.tentarNovamente}>
                Tentar novamente
              </Text>
            </Pressable>
          </View>
        ) : null}

        {relatorio && (
          <>
            {/* ALUNOS */}
            <Text style={styles.secaoTitulo}>
              👥 Alunos e professores
            </Text>

            <View style={styles.grade}>
              <Indicador
                titulo="Alunos cadastrados"
                valor={relatorio.alunos.total}
              />

              <Indicador
                titulo="Professores"
                valor={relatorio.professores.total}
              />

              <Indicador
                titulo="Professores ativos"
                valor={relatorio.professores.ativos}
              />

              <Indicador
                titulo="Planos cadastrados"
                valor={relatorio.planos.total}
              />
            </View>

            {/* MATRÍCULAS */}
            <Text style={styles.secaoTitulo}>
              📋 Matrículas
            </Text>

            <View style={styles.grade}>
              <Indicador
                titulo="Total de matrículas"
                valor={relatorio.matriculas.total}
              />

              <Indicador
                titulo="Matrículas ativas"
                valor={relatorio.matriculas.ativas}
              />

              <Indicador
                titulo="Matrículas inativas"
                valor={relatorio.matriculas.inativas}
              />
            </View>

            {/* FINANCEIRO */}
            <Text style={styles.secaoTitulo}>
              💰 Resumo financeiro
            </Text>

            <View style={styles.financeiroCard}>
              <Text style={styles.financeiroLabel}>
                Total recebido
              </Text>

              <Text style={styles.financeiroRecebido}>
                {formatarMoeda(
                  relatorio.pagamentos.valorRecebido
                )}
              </Text>
            </View>

            <View style={styles.financeiroCard}>
              <Text style={styles.financeiroLabel}>
                Total pendente
              </Text>

              <Text style={styles.financeiroPendente}>
                {formatarMoeda(
                  relatorio.pagamentos.valorPendente
                )}
              </Text>
            </View>

            <View style={styles.financeiroCard}>
              <Text style={styles.financeiroLabel}>
                Total em atraso
              </Text>

              <Text style={styles.financeiroAtrasado}>
                {formatarMoeda(
                  relatorio.pagamentos.valorAtrasado
                )}
              </Text>
            </View>

            {/* GRÁFICO PAGAMENTOS */}
            <Text style={styles.secaoTitulo}>
              📊 Situação dos pagamentos
            </Text>

            <View style={styles.graficoCard}>
              <Barra
                titulo="Pagos"
                valor={relatorio.pagamentos.pagos}
                total={relatorio.pagamentos.total}
                cor="#22C55E"
              />

              <Barra
                titulo="Pendentes"
                valor={relatorio.pagamentos.pendentes}
                total={relatorio.pagamentos.total}
                cor="#F59E0B"
              />

              <Barra
                titulo="Atrasados"
                valor={relatorio.pagamentos.atrasados}
                total={relatorio.pagamentos.total}
                cor="#EF4444"
              />
            </View>

            {/* GRÁFICO MATRÍCULAS */}
            <Text style={styles.secaoTitulo}>
              📊 Situação das matrículas
            </Text>

            <View style={styles.graficoCard}>
              <Barra
                titulo="Ativas"
                valor={relatorio.matriculas.ativas}
                total={relatorio.matriculas.total}
                cor="#A855F7"
              />

              <Barra
                titulo="Inativas"
                valor={relatorio.matriculas.inativas}
                total={relatorio.matriculas.total}
                cor="#64748B"
              />
            </View>
          </>
        )}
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
    padding: 20,
    paddingBottom: 45,
  },

  carregamento: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
    marginBottom: 20,
  },

  botaoAtualizar: {
    backgroundColor: "#382253",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
  },

  botaoAtualizarTexto: {
    color: "#E9D5FF",
    fontWeight: "bold",
  },

  secaoTitulo: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "bold",
    marginTop: 22,
    marginBottom: 15,
  },

  grade: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  indicador: {
    width: "47%",
    backgroundColor: "#281B3D",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
  },

  indicadorValor: {
    color: "#C084FC",
    fontSize: 25,
    fontWeight: "bold",
  },

  indicadorTitulo: {
    color: "#D8C7EA",
    fontSize: 12,
    marginTop: 8,
    textAlign: "center",
  },

  financeiroCard: {
    backgroundColor: "#281B3D",
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
  },

  financeiroLabel: {
    color: "#D8C7EA",
    fontSize: 13,
  },

  financeiroRecebido: {
    color: "#4ADE80",
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 8,
  },

  financeiroPendente: {
    color: "#FBBF24",
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 8,
  },

  financeiroAtrasado: {
    color: "#FDA4AF",
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 8,
  },

  graficoCard: {
    backgroundColor: "#281B3D",
    borderRadius: 14,
    padding: 18,
  },

  barraContainer: {
    marginBottom: 20,
  },

  barraTopo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 9,
  },

  barraTitulo: {
    color: "#E9D5FF",
    fontSize: 14,
  },

  barraValor: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },

  barraFundo: {
    height: 12,
    borderRadius: 10,
    backgroundColor: "#47345F",
    overflow: "hidden",
  },

  barraPreenchimento: {
    height: "100%",
    borderRadius: 10,
  },

  cardErro: {
    backgroundColor: "#3B1D36",
    padding: 15,
    borderRadius: 12,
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
