
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
    atualizarPlanoAdmin,
    listarPlanosAdmin,
} from "../services/admin-planos";

export default function AdminEditarPlano() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [nome, setNome] = useState("");
  const [duracao, setDuracao] = useState("");
  const [valor, setValor] = useState("");
  const [ativo, setAtivo] = useState(true);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let montado = true;

    async function carregarPlano() {
      try {
        const planoId = Number(id);

        if (!Number.isInteger(planoId) || planoId <= 0) {
          throw new Error("ID do plano inválido.");
        }

        const planos = await listarPlanosAdmin();

        const plano = planos.find(
          (item) => item.planoId === planoId
        );

        if (!plano) {
          throw new Error("Plano não encontrado.");
        }

        if (!montado) return;

        setNome(plano.nome);
        setDuracao(String(plano.duracaoMeses));
        setValor(String(plano.valor).replace(".", ","));
        setAtivo(plano.ativo);
      } catch (error) {
        if (!montado) return;

        setErro(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar o plano."
        );
      } finally {
        if (montado) {
          setCarregando(false);
        }
      }
    }

    carregarPlano();

    return () => {
      montado = false;
    };
  }, [id]);

  async function salvarAlteracoes() {
    if (salvando) return;

    const nomeLimpo = nome.trim();
    const meses = Number(duracao.trim());
    const preco = Number(valor.trim().replace(",", "."));
    const planoId = Number(id);

    if (!nomeLimpo) {
      Alert.alert("Atenção", "Informe o nome do plano.");
      return;
    }

    if (
      !duracao.trim() ||
      !Number.isInteger(meses) ||
      meses <= 0
    ) {
      Alert.alert(
        "Atenção",
        "Informe uma duração válida em meses."
      );
      return;
    }

    if (
      !valor.trim() ||
      !Number.isFinite(preco) ||
      preco <= 0
    ) {
      Alert.alert(
        "Atenção",
        "Informe um valor válido para o plano."
      );
      return;
    }

    setSalvando(true);

    try {
      await atualizarPlanoAdmin({
        planoId,
        nome: nomeLimpo,
        duracaoMeses: meses,
        valor: preco,
        ativo,
      });

      Alert.alert(
        "Sucesso!",
        "Plano atualizado com sucesso.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Erro",
        error instanceof Error
          ? error.message
          : "Não foi possível atualizar o plano."
      );
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centralizado}>
          <ActivityIndicator
            size="large"
            color="#A855F7"
          />
          <Text style={styles.descricao}>
            Carregando dados do plano...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (erro) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centralizado}>
          <Text style={styles.erro}>{erro}</Text>

          <Pressable
            style={styles.botao}
            onPress={() => router.back()}
          >
            <Text style={styles.textoBotao}>Voltar</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.conteudo}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable
            onPress={() => router.back()}
            style={styles.voltar}
          >
            <Text style={styles.textoVoltar}>‹ Voltar</Text>
          </Pressable>

          <Text style={styles.etiqueta}>
            FITCONTROL ADMIN
          </Text>

          <Text style={styles.titulo}>Editar Plano</Text>

          <Text style={styles.descricao}>
            Atualize as informações do plano cadastrado.
          </Text>

          <View style={styles.formulario}>
            <Text style={styles.label}>Nome do plano</Text>

            <TextInput
              style={styles.input}
              value={nome}
              onChangeText={setNome}
              placeholder="Nome do plano"
              placeholderTextColor="#8F819F"
              maxLength={100}
            />

            <Text style={styles.label}>
              Duração em meses
            </Text>

            <TextInput
              style={styles.input}
              value={duracao}
              onChangeText={setDuracao}
              keyboardType="number-pad"
              placeholder="Ex.: 3"
              placeholderTextColor="#8F819F"
            />

            <Text style={styles.label}>
              Valor do plano (R$)
            </Text>

            <TextInput
              style={styles.input}
              value={valor}
              onChangeText={setValor}
              keyboardType="decimal-pad"
              placeholder="Ex.: 149,90"
              placeholderTextColor="#8F819F"
            />

            <View style={styles.linhaStatus}>
              <View style={styles.flex}>
                <Text style={styles.label}>Plano ativo</Text>

                <Text style={styles.textoStatus}>
                  {ativo
                    ? "Disponível para novas matrículas"
                    : "Plano inativo"}
                </Text>
              </View>

              <Switch
                value={ativo}
                onValueChange={setAtivo}
                trackColor={{
                  false: "#665477",
                  true: "#7944D9",
                }}
                thumbColor="#FFFFFF"
              />
            </View>

            <Pressable
              style={[
                styles.botao,
                salvando && styles.botaoDesabilitado,
              ]}
              disabled={salvando}
              onPress={salvarAlteracoes}
            >
              {salvando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.textoBotao}>
                  Salvar alterações
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#10091C",
  },
  flex: {
    flex: 1,
  },
  conteudo: {
    padding: 24,
    paddingBottom: 40,
  },
  centralizado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  voltar: {
    marginBottom: 25,
  },
  textoVoltar: {
    color: "#D8B4FE",
    fontSize: 16,
    fontWeight: "600",
  },
  etiqueta: {
    color: "#C4A0F5",
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 10,
  },
  titulo: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
  },
  descricao: {
    color: "#C9B9DE",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 30,
  },
  formulario: {
    backgroundColor: "#281B3D",
    borderRadius: 18,
    padding: 20,
  },
  label: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 9,
  },
  input: {
    backgroundColor: "#160E25",
    borderWidth: 1,
    borderColor: "#49315F",
    borderRadius: 12,
    color: "#FFFFFF",
    fontSize: 16,
    padding: 15,
    marginBottom: 22,
  },
  linhaStatus: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  textoStatus: {
    color: "#C9B9DE",
    fontSize: 12,
    marginTop: 2,
  },
  botao: {
    backgroundColor: "#7944D9",
    borderRadius: 14,
    padding: 17,
    alignItems: "center",
    marginTop: 10,
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
  textoBotao: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  erro: {
    color: "#FCA5A5",
    fontSize: 15,
    textAlign: "center",
    marginBottom: 20,
  },
});
