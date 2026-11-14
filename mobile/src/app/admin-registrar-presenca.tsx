
import { useEffect, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { router } from "expo-router";

import {
    listarAlunosAdmin,
    type AlunoAdmin,
} from "../services/admin-alunos";

import {
    registrarPresencaAdmin,
} from "../services/admin-presencas";

// ==========================================
// DATA LOCAL NO FORMATO AAAA-MM-DD
// ==========================================
function obterDataHoje(): string {
  const hoje = new Date();

  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

// ==========================================
// VALIDAR DATA
// ==========================================
function dataValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return false;
  }

  const [ano, mes, dia] = valor.split("-").map(Number);

  const data = new Date(ano, mes - 1, dia);

  return (
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia
  );
}

// ==========================================
// TELA DE REGISTRO DE PRESENÇA
// ==========================================
export default function AdminRegistrarPresencaScreen() {
  const [alunos, setAlunos] = useState<AlunoAdmin[]>([]);
  const [alunoSelecionado, setAlunoSelecionado] =
    useState<AlunoAdmin | null>(null);

  const [pesquisa, setPesquisa] = useState("");
  const [mostrarAlunos, setMostrarAlunos] = useState(false);

  const [data, setData] = useState(obterDataHoje());
  const [status, setStatus] = useState("Presente");

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  // ==========================================
  // CARREGAR ALUNOS
  // ==========================================
  useEffect(() => {
    let ativo = true;

    async function carregarAlunos() {
      try {
        const resultado = await listarAlunosAdmin();

        if (ativo) {
          setAlunos(
            resultado
              .filter((aluno) => aluno.ativo)
              .sort((a, b) =>
                a.nome.localeCompare(b.nome, "pt-BR")
              )
          );
        }
      } catch (error) {
        if (ativo) {
          Alert.alert(
            "Erro",
            error instanceof Error
              ? error.message
              : "Não foi possível carregar os alunos."
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarAlunos();

    return () => {
      ativo = false;
    };
  }, []);

  // ==========================================
  // FILTRAR ALUNOS
  // ==========================================
  const alunosFiltrados = alunos.filter((aluno) => {
    const termo = pesquisa.trim().toLowerCase();

    return (
      aluno.nome.toLowerCase().includes(termo) ||
      String(aluno.alunoId).includes(termo)
    );
  });

  // ==========================================
  // SALVAR PRESENÇA
  // ==========================================
  async function salvarPresenca() {
    if (salvando) return;

    if (!alunoSelecionado) {
      Alert.alert(
        "Aluno obrigatório",
        "Selecione um aluno para registrar a presença."
      );
      return;
    }

    if (!dataValida(data)) {
      Alert.alert(
        "Data inválida",
        "Informe uma data válida no formato AAAA-MM-DD."
      );
      return;
    }

    if (data > obterDataHoje()) {
      Alert.alert(
        "Data inválida",
        "Não é possível registrar presença em uma data futura."
      );
      return;
    }

    setSalvando(true);

    try {
      await registrarPresencaAdmin({
        alunoId: alunoSelecionado.alunoId,
        data: `${data}T12:00:00`,
        status,
      });

      Alert.alert(
        "Sucesso!",
        `Presença de ${alunoSelecionado.nome} registrada com sucesso.`,
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Não foi possível registrar",
        error instanceof Error
          ? error.message
          : "Ocorreu um erro ao registrar a presença."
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
          <Text style={styles.textoSecundario}>
            Carregando alunos...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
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
          Registrar presença
        </Text>

        <Text style={styles.subtitulo}>
          Registre a frequência dos alunos da academia.
        </Text>

        <View style={styles.card}>
          {/* SELECIONAR ALUNO */}
          <Text style={styles.label}>
            Aluno *
          </Text>

          <Pressable
            style={styles.seletor}
            onPress={() =>
              setMostrarAlunos(!mostrarAlunos)
            }
          >
            <Text style={styles.seletorTexto}>
              {alunoSelecionado
                ? alunoSelecionado.nome
                : "Selecione um aluno"}
            </Text>

            <Text style={styles.seta}>
              {mostrarAlunos ? "▲" : "▼"}
            </Text>
          </Pressable>

          {mostrarAlunos && (
            <View style={styles.listaAlunos}>
              <TextInput
                style={styles.inputPesquisa}
                placeholder="Pesquisar aluno..."
                placeholderTextColor="#9F90B5"
                value={pesquisa}
                onChangeText={setPesquisa}
              />

              <FlatList
                data={alunosFiltrados}
                keyExtractor={(item) =>
                  String(item.alunoId)
                }
                nestedScrollEnabled
                scrollEnabled
                style={styles.lista}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <Pressable
                    style={styles.opcaoAluno}
                    onPress={() => {
                      setAlunoSelecionado(item);
                      setMostrarAlunos(false);
                      setPesquisa("");
                    }}
                  >
                    <Text style={styles.nomeAluno}>
                      {item.nome}
                    </Text>

                    <Text style={styles.codigoAluno}>
                      Código: {item.alunoId}
                    </Text>
                  </Pressable>
                )}
                ListEmptyComponent={
                  <Text style={styles.listaVazia}>
                    Nenhum aluno encontrado.
                  </Text>
                }
              />
            </View>
          )}

          {/* DATA */}
          <Text style={styles.label}>
            Data da presença *
          </Text>

          <TextInput
            style={styles.input}
            value={data}
            onChangeText={setData}
            placeholder="AAAA-MM-DD"
            placeholderTextColor="#9F90B5"
            keyboardType="numbers-and-punctuation"
            maxLength={10}
          />

          <Text style={styles.ajuda}>
            Formato: ano-mês-dia. Exemplo: 2026-11-02
          </Text>

          {/* STATUS */}
          <Text style={styles.label}>
            Status
          </Text>

          <View style={styles.statusSelecionado}>
            <Text style={styles.statusTexto}>
              ✓ {status}
            </Text>
          </View>

          <Text style={styles.ajuda}>
            O registro será realizado como Presente.
          </Text>

          {/* SALVAR */}
          <Pressable
            style={[
              styles.botaoSalvar,
              salvando && styles.botaoDesabilitado,
            ]}
            onPress={salvarPresenca}
            disabled={salvando}
          >
            {salvando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoTexto}>
                Registrar presença
              </Text>
            )}
          </Pressable>
        </View>

        <Text style={styles.observacao}>
          O aluno precisa possuir matrícula ativa e não
          pode ter outra presença registrada na mesma data.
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
    padding: 22,
    paddingBottom: 50,
  },

  carregamento: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  textoSecundario: {
    color: "#C4B5D6",
    marginTop: 15,
  },

  voltar: {
    marginTop: 12,
    marginBottom: 25,
  },

  voltarTexto: {
    color: "#C084FC",
    fontSize: 16,
    fontWeight: "600",
  },

  titulo: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "bold",
  },

  subtitulo: {
    color: "#B9A9CD",
    fontSize: 14,
    marginTop: 8,
    marginBottom: 25,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
  },

  label: {
    color: "#21132F",
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 10,
    marginTop: 18,
  },

  seletor: {
    borderWidth: 1,
    borderColor: "#E5D9F0",
    borderRadius: 12,
    padding: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  seletorTexto: {
    color: "#21132F",
    fontSize: 14,
    flex: 1,
  },

  seta: {
    color: "#7944D9",
    marginLeft: 10,
  },

  listaAlunos: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#E5D9F0",
    borderRadius: 12,
    padding: 10,
  },

  inputPesquisa: {
    backgroundColor: "#F3EDF9",
    color: "#21132F",
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },

  lista: {
    maxHeight: 220,
  },

  opcaoAluno: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F0E9F5",
  },

  nomeAluno: {
    color: "#21132F",
    fontSize: 14,
    fontWeight: "600",
  },

  codigoAluno: {
    color: "#746B80",
    fontSize: 12,
    marginTop: 4,
  },

  listaVazia: {
    color: "#746B80",
    padding: 15,
    textAlign: "center",
  },

  input: {
    borderWidth: 1,
    borderColor: "#E5D9F0",
    borderRadius: 12,
    padding: 15,
    color: "#21132F",
    fontSize: 15,
  },

  ajuda: {
    color: "#746B80",
    fontSize: 12,
    marginTop: 8,
  },

  statusSelecionado: {
    backgroundColor: "#DCFCE7",
    borderRadius: 12,
    padding: 15,
  },

  statusTexto: {
    color: "#166534",
    fontWeight: "bold",
    fontSize: 14,
  },

  botaoSalvar: {
    backgroundColor: "#7944D9",
    borderRadius: 12,
    padding: 17,
    alignItems: "center",
    marginTop: 30,
  },

  botaoDesabilitado: {
    opacity: 0.6,
  },

  botaoTexto: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },

  observacao: {
    color: "#B9A9CD",
    fontSize: 12,
    textAlign: "center",
    marginTop: 20,
    lineHeight: 19,
  },
});
