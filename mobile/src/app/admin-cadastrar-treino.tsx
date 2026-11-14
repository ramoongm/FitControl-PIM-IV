
import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { useFocusEffect, useRouter } from "expo-router";

import {
    listarAlunosAdmin,
    type AlunoAdmin,
} from "../services/admin-alunos";

import {
    listarProfessoresAdmin,
    type ProfessorAdmin,
} from "../services/admin-professores";

import {
    cadastrarTreinoAdmin,
} from "../services/admin-treinos";

import {
    listarMatriculasAdmin,
} from "../services/matriculas";

import { obterTipoUsuario } from "../services/auth";

interface ExercicioFormulario {
  id: number;
  nome: string;
  series: string;
  repeticoes: string;
  observacao: string;
}

export default function AdminCadastrarTreino() {
  const router = useRouter();

  const [alunos, setAlunos] = useState<AlunoAdmin[]>([]);
  const [professores, setProfessores] =
    useState<ProfessorAdmin[]>([]);

  const [alunoId, setAlunoId] = useState<number | null>(null);
  const [professorId, setProfessorId] =
    useState<number | null>(null);

  const [nome, setNome] = useState("");
  const [foco, setFoco] = useState("");
  const [duracao, setDuracao] = useState("");
  const [observacoes, setObservacoes] = useState("");

  const [exercicios, setExercicios] = useState<
    ExercicioFormulario[]
  >([
    {
      id: 1,
      nome: "",
      series: "",
      repeticoes: "",
      observacao: "",
    },
  ]);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const carregarDados = useCallback(async () => {
    try {
      const perfil = (
        (await obterTipoUsuario()) || ""
      ).trim().toLowerCase();

      if (
        perfil !== "admin" &&
        perfil !== "administrador"
      ) {
        Alert.alert(
          "Acesso negado",
          "Esta área é exclusiva para administradores."
        );
        router.replace("/admin-dashboard");
        return;
      }

      const [
        listaAlunos,
        listaProfessores,
        listaMatriculas,
      ] = await Promise.all([
        listarAlunosAdmin(),
        listarProfessoresAdmin(),
        listarMatriculasAdmin(),
      ]);

      // Apenas alunos ativos com matrícula ativa
      const idsMatriculados = new Set(
        listaMatriculas
          .filter(
            (matricula) =>
              matricula.status.toLowerCase() === "ativa"
          )
          .map((matricula) => matricula.alunoId)
      );

      setAlunos(
        listaAlunos.filter(
          (aluno) =>
            aluno.ativo &&
            idsMatriculados.has(aluno.alunoId)
        )
      );

      // Apenas professores ativos
      setProfessores(
        listaProfessores.filter(
          (professor) => professor.ativo
        )
      );
    } catch (erro) {
      Alert.alert(
        "Erro ao carregar dados",
        erro instanceof Error
          ? erro.message
          : "Não foi possível carregar alunos e professores."
      );
    } finally {
      setCarregando(false);
    }
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      carregarDados();
    }, [carregarDados])
  );

  function adicionarExercicio() {
    setExercicios((anteriores) => [
      ...anteriores,
      {
        id: Date.now(),
        nome: "",
        series: "",
        repeticoes: "",
        observacao: "",
      },
    ]);
  }

  function removerExercicio(id: number) {
    if (exercicios.length === 1) {
      Alert.alert(
        "Atenção",
        "A ficha precisa ter pelo menos um exercício."
      );
      return;
    }

    setExercicios((anteriores) =>
      anteriores.filter((item) => item.id !== id)
    );
  }

  function atualizarExercicio(
    id: number,
    campo: "nome" | "series" | "repeticoes" | "observacao",
    valor: string
  ) {
    setExercicios((anteriores) =>
      anteriores.map((item) =>
        item.id === id
          ? { ...item, [campo]: valor }
          : item
      )
    );
  }

  async function salvarTreino() {
    if (salvando) return;

    if (!alunoId) {
      Alert.alert("Atenção", "Selecione um aluno.");
      return;
    }

    if (!professorId) {
      Alert.alert("Atenção", "Selecione um professor.");
      return;
    }

    if (!nome.trim()) {
      Alert.alert("Atenção", "Informe o nome do treino.");
      return;
    }

    if (exercicios.some((item) => !item.nome.trim())) {
      Alert.alert(
        "Atenção",
        "Informe o nome de todos os exercícios."
      );
      return;
    }

    if (
      exercicios.some(
        (item) =>
          !/^\d+$/.test(item.series.trim()) ||
          Number(item.series) <= 0 ||
          !/^\d+$/.test(item.repeticoes.trim()) ||
          Number(item.repeticoes) <= 0
      )
    ) {
      Alert.alert(
        "Atenção",
        "Informe séries e repetições com números inteiros maiores que zero."
      );
      return;
    }

    const descricao = JSON.stringify({
      nome: nome.trim(),
      foco: foco.trim(),
      duracao: duracao.trim(),
      exercicios: exercicios.map((item) => ({
        nome: item.nome.trim(),
        series: Number(item.series),
        repeticoes: Number(item.repeticoes),
        observacao: item.observacao.trim(),
      })),
      observacoes: observacoes.trim(),
    });

    Alert.alert(
      "Confirmar cadastro",
      "Ao cadastrar esta ficha, o treino ativo anterior do aluno será desativado. Deseja continuar?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Cadastrar",
          onPress: async () => {
            setSalvando(true);

            try {
              await cadastrarTreinoAdmin({
                alunoId,
                professorId,
                descricao,
              });

              Alert.alert(
                "Sucesso",
                "Ficha de treino cadastrada com sucesso!",
                [
                  {
                    text: "OK",
                    onPress: () => router.back(),
                  },
                ]
              );
            } catch (erro) {
              Alert.alert(
                "Erro ao cadastrar",
                erro instanceof Error
                  ? erro.message
                  : "Não foi possível cadastrar o treino."
              );
            } finally {
              setSalvando(false);
            }
          },
        },
      ]
    );
  }

  if (carregando) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator
          size="large"
          color="#A855F7"
          style={{ flex: 1 }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.voltar}
        >
          <Text style={styles.voltarTexto}>
            ← Voltar
          </Text>
        </TouchableOpacity>

        <Text style={styles.titulo}>
          Nova ficha de treino
        </Text>

        <Text style={styles.subtitulo}>
          Cadastre os exercícios e vincule a ficha ao aluno.
        </Text>

        <Text style={styles.secaoTitulo}>
          1. Selecione o aluno
        </Text>

        {alunos.length === 0 ? (
          <Text style={styles.aviso}>
            Nenhum aluno ativo com matrícula ativa encontrado.
          </Text>
        ) : (
          alunos.map((aluno) => (
            <TouchableOpacity
              key={aluno.alunoId}
              style={[
                styles.opcao,
                alunoId === aluno.alunoId &&
                  styles.opcaoSelecionada,
              ]}
              onPress={() => setAlunoId(aluno.alunoId)}
            >
              <Text style={styles.opcaoTexto}>
                {aluno.nome}
              </Text>

              <Text style={styles.opcaoMarcador}>
                {alunoId === aluno.alunoId ? "●" : "○"}
              </Text>
            </TouchableOpacity>
          ))
        )}

        <Text style={styles.secaoTitulo}>
          2. Selecione o professor
        </Text>

        {professores.length === 0 ? (
          <Text style={styles.aviso}>
            Nenhum professor ativo encontrado.
          </Text>
        ) : (
          professores.map((professor) => (
            <TouchableOpacity
              key={professor.professorId}
              style={[
                styles.opcao,
                professorId === professor.professorId &&
                  styles.opcaoSelecionada,
              ]}
              onPress={() =>
                setProfessorId(professor.professorId)
              }
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.opcaoTexto}>
                  {professor.nome}
                </Text>

                {professor.especialidade ? (
                  <Text style={styles.opcaoDetalhe}>
                    {professor.especialidade}
                  </Text>
                ) : null}
              </View>

              <Text style={styles.opcaoMarcador}>
                {professorId === professor.professorId
                  ? "●"
                  : "○"}
              </Text>
            </TouchableOpacity>
          ))
        )}

        <Text style={styles.secaoTitulo}>
          3. Informações do treino
        </Text>

        <Text style={styles.label}>Nome do treino *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: Treino A"
          placeholderTextColor="#9F90B5"
          value={nome}
          onChangeText={setNome}
        />

        <Text style={styles.label}>Foco</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: Hipertrofia"
          placeholderTextColor="#9F90B5"
          value={foco}
          onChangeText={setFoco}
        />

        <Text style={styles.label}>Duração</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: 50 min"
          placeholderTextColor="#9F90B5"
          value={duracao}
          onChangeText={setDuracao}
        />

        <Text style={styles.secaoTitulo}>
          4. Exercícios
        </Text>

        {exercicios.map((exercicio, index) => (
          <View
            key={exercicio.id}
            style={styles.cardExercicio}
          >
            <View style={styles.exercicioTopo}>
              <Text style={styles.exercicioTitulo}>
                Exercício {index + 1}
              </Text>

              <TouchableOpacity
                onPress={() =>
                  removerExercicio(exercicio.id)
                }
              >
                <Text style={styles.remover}>
                  Remover
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>
              Nome do exercício *
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Agachamento"
              placeholderTextColor="#9F90B5"
              value={exercicio.nome}
              onChangeText={(valor) =>
                atualizarExercicio(
                  exercicio.id,
                  "nome",
                  valor
                )
              }
            />

            <View style={styles.linhaCampos}>
              <View style={styles.campoMetade}>
                <Text style={styles.label}>
                  Séries *
                </Text>
                <TextInput
                  style={styles.input}
                  keyboardType="number-pad"
                  placeholder="3"
                  placeholderTextColor="#9F90B5"
                  value={exercicio.series}
                  onChangeText={(valor) =>
                    atualizarExercicio(
                      exercicio.id,
                      "series",
                      valor
                    )
                  }
                />
              </View>

              <View style={styles.campoMetade}>
                <Text style={styles.label}>
                  Repetições *
                </Text>
                <TextInput
                  style={styles.input}
                  keyboardType="number-pad"
                  placeholder="12"
                  placeholderTextColor="#9F90B5"
                  value={exercicio.repeticoes}
                  onChangeText={(valor) =>
                    atualizarExercicio(
                      exercicio.id,
                      "repeticoes",
                      valor
                    )
                  }
                />
              </View>
            </View>

            <Text style={styles.label}>
              Observação
            </Text>
            <TextInput
              style={[styles.input, styles.inputMultilinha]}
              placeholder="Ex.: Movimento controlado"
              placeholderTextColor="#9F90B5"
              multiline
              value={exercicio.observacao}
              onChangeText={(valor) =>
                atualizarExercicio(
                  exercicio.id,
                  "observacao",
                  valor
                )
              }
            />
          </View>
        ))}

        <TouchableOpacity
          style={styles.botaoAdicionar}
          onPress={adicionarExercicio}
        >
          <Text style={styles.botaoAdicionarTexto}>
            + Adicionar exercício
          </Text>
        </TouchableOpacity>

        <Text style={styles.secaoTitulo}>
          5. Observações gerais
        </Text>

        <TextInput
          style={[styles.input, styles.inputMultilinha]}
          placeholder="Orientações adicionais para o aluno"
          placeholderTextColor="#9F90B5"
          multiline
          value={observacoes}
          onChangeText={setObservacoes}
        />

        <Text style={styles.aviso}>
          Ao salvar uma nova ficha, o treino ativo anterior
          deste aluno será desativado.
        </Text>

        <TouchableOpacity
          style={[
            styles.botaoSalvar,
            salvando && styles.botaoDesabilitado,
          ]}
          disabled={salvando}
          onPress={salvarTreino}
        >
          {salvando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.botaoSalvarTexto}>
              Salvar ficha de treino
            </Text>
          )}
        </TouchableOpacity>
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
    padding: 20,
    paddingBottom: 45,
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
    fontSize: 27,
    fontWeight: "bold",
  },
  subtitulo: {
    color: "#B9A9CD",
    fontSize: 14,
    marginTop: 8,
    marginBottom: 25,
  },
  secaoTitulo: {
    color: "#C084FC",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 15,
  },
  opcao: {
    backgroundColor: "#281B3D",
    borderRadius: 12,
    padding: 15,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  opcaoSelecionada: {
    borderWidth: 2,
    borderColor: "#A855F7",
  },
  opcaoTexto: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  opcaoDetalhe: {
    color: "#B9A9CD",
    fontSize: 12,
    marginTop: 5,
  },
  opcaoMarcador: {
    color: "#C084FC",
    fontSize: 22,
    marginLeft: 10,
  },
  label: {
    color: "#D8C7EA",
    fontSize: 13,
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#281B3D",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: "#FFFFFF",
    fontSize: 15,
    marginBottom: 14,
  },
  inputMultilinha: {
    minHeight: 85,
    textAlignVertical: "top",
  },
  linhaCampos: {
    flexDirection: "row",
    gap: 12,
  },
  campoMetade: {
    flex: 1,
  },
  cardExercicio: {
    backgroundColor: "#20152F",
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
  },
  exercicioTopo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  exercicioTitulo: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  remover: {
    color: "#FCA5A5",
    fontSize: 13,
    fontWeight: "600",
  },
  botaoAdicionar: {
    borderWidth: 1,
    borderColor: "#A855F7",
    borderRadius: 12,
    padding: 15,
    alignItems: "center",
  },
  botaoAdicionarTexto: {
    color: "#C084FC",
    fontWeight: "bold",
  },
  aviso: {
    color: "#B9A9CD",
    fontSize: 13,
    lineHeight: 20,
    marginVertical: 18,
  },
  botaoSalvar: {
    backgroundColor: "#7944D9",
    borderRadius: 12,
    padding: 17,
    alignItems: "center",
    marginTop: 10,
  },
  botaoSalvarTexto: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
});
