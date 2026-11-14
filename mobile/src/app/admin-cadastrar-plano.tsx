
import { router } from "expo-router";
import { useState } from "react";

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

import { SafeAreaView } from "react-native-safe-area-context";

import { cadastrarPlanoAdmin } from "../services/admin-planos";

export default function AdminCadastrarPlano() {
  const [nome, setNome] = useState("");
  const [duracao, setDuracao] = useState("");
  const [valor, setValor] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function cadastrar() {
    if (salvando) return;

    const nomeLimpo = nome.trim();
    const meses = Number(duracao.trim());
    const valorLimpo = valor.trim().replace(",", ".");
    const preco = Number(valorLimpo);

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
      await cadastrarPlanoAdmin({
        nome: nomeLimpo,
        duracaoMeses: meses,
        valor: preco,
      });

      Alert.alert(
        "Sucesso!",
        "Plano cadastrado com sucesso.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      const mensagem =
        error instanceof Error
          ? error.message
          : "Não foi possível cadastrar o plano.";

      Alert.alert("Erro", mensagem);
    } finally {
      setSalvando(false);
    }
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
            style={styles.voltar}
            onPress={() => router.back()}
          >
            <Text style={styles.textoVoltar}>‹ Voltar</Text>
          </Pressable>

          <Text style={styles.etiqueta}>
            FITCONTROL ADMIN
          </Text>

          <Text style={styles.titulo}>
            Cadastrar Plano
          </Text>

          <Text style={styles.descricao}>
            Adicione um novo plano para os alunos da academia.
          </Text>

          <View style={styles.formulario}>
            <Text style={styles.label}>Nome do plano</Text>

            <TextInput
              style={styles.input}
              placeholder="Ex.: Trimestral"
              placeholderTextColor="#8F819F"
              value={nome}
              onChangeText={setNome}
              autoCapitalize="words"
              maxLength={100}
            />

            <Text style={styles.label}>
              Duração em meses
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Ex.: 3"
              placeholderTextColor="#8F819F"
              value={duracao}
              onChangeText={setDuracao}
              keyboardType="number-pad"
            />

            <Text style={styles.label}>
              Valor do plano (R$)
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Ex.: 149,90"
              placeholderTextColor="#8F819F"
              value={valor}
              onChangeText={setValor}
              keyboardType="decimal-pad"
            />

            <Text style={styles.observacao}>
              O novo plano será cadastrado como ativo.
            </Text>

            <Pressable
              style={[
                styles.botao,
                salvando && styles.botaoDesabilitado,
              ]}
              onPress={cadastrar}
              disabled={salvando}
            >
              {salvando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.textoBotao}>
                  Cadastrar plano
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

  observacao: {
    color: "#C9B9DE",
    fontSize: 12,
    lineHeight: 19,
    marginBottom: 25,
  },

  botao: {
    backgroundColor: "#7944D9",
    borderRadius: 14,
    padding: 17,
    alignItems: "center",
  },

  botaoDesabilitado: {
    opacity: 0.6,
  },

  textoBotao: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
