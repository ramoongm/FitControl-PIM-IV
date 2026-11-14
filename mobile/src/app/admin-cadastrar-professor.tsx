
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

import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import {
    cadastrarProfessorAdmin,
} from "../services/admin-professores";

export default function AdminCadastrarProfessorScreen() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] =
    useState("");
  const [telefone, setTelefone] = useState("");
  const [especialidade, setEspecialidade] =
    useState("");
  const [mostrarSenha, setMostrarSenha] =
    useState(false);
  const [salvando, setSalvando] = useState(false);

  async function salvarProfessor() {
    if (salvando) return;

    if (!nome.trim()) {
      Alert.alert(
        "Atenção",
        "Informe o nome do professor."
      );
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email.trim()
      )
    ) {
      Alert.alert(
        "Atenção",
        "Informe um e-mail válido."
      );
      return;
    }

    if (senha.length < 8) {
      Alert.alert(
        "Atenção",
        "A senha deve ter pelo menos 8 caracteres."
      );
      return;
    }

    if (senha !== confirmarSenha) {
      Alert.alert(
        "Atenção",
        "As senhas não coincidem."
      );
      return;
    }

    setSalvando(true);

    try {
      await cadastrarProfessorAdmin({
        nome: nome.trim(),
        email: email.trim(),
        senha,
        telefone: telefone.trim(),
        especialidade: especialidade.trim(),
      });

      setSenha("");
      setConfirmarSenha("");

      Alert.alert(
        "Sucesso",
        "Professor cadastrado com sucesso!",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Erro ao cadastrar professor",
        error instanceof Error
          ? error.message
          : "Não foi possível cadastrar o professor."
      );
    } finally {
      setSalvando(false);
    }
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
          <Pressable
            style={styles.voltar}
            onPress={() => router.back()}
          >
            <Text style={styles.voltarTexto}>
              ← Voltar
            </Text>
          </Pressable>

          <Text style={styles.titulo}>
            Cadastrar professor
          </Text>

          <Text style={styles.subtitulo}>
            Preencha os dados para cadastrar um
            professor e criar seu acesso ao FitControl.
          </Text>

          <View style={styles.card}>
            <Text style={styles.secaoTitulo}>
              Dados pessoais
            </Text>

            <Text style={styles.label}>
              Nome completo *
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Nome do professor"
              placeholderTextColor="#9F90B5"
              value={nome}
              onChangeText={setNome}
              autoCapitalize="words"
              editable={!salvando}
            />

            <Text style={styles.label}>
              E-mail *
            </Text>

            <TextInput
              style={styles.input}
              placeholder="professor@email.com"
              placeholderTextColor="#9F90B5"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!salvando}
            />

            <Text style={styles.label}>
              Telefone
            </Text>

            <TextInput
              style={styles.input}
              placeholder="(11) 99999-9999"
              placeholderTextColor="#9F90B5"
              value={telefone}
              onChangeText={setTelefone}
              keyboardType="phone-pad"
              editable={!salvando}
            />

            <Text style={styles.label}>
              Especialidade
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Ex.: Musculação, Pilates..."
              placeholderTextColor="#9F90B5"
              value={especialidade}
              onChangeText={setEspecialidade}
              editable={!salvando}
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.secaoTitulo}>
              Acesso ao sistema
            </Text>

            <Text style={styles.descricao}>
              Defina a senha inicial que o professor
              utilizará para acessar o FitControl.
            </Text>

            <Text style={styles.label}>
              Senha *
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Mínimo de 8 caracteres"
              placeholderTextColor="#9F90B5"
              value={senha}
              onChangeText={setSenha}
              secureTextEntry={!mostrarSenha}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!salvando}
            />

            <Text style={styles.label}>
              Confirmar senha *
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Digite a senha novamente"
              placeholderTextColor="#9F90B5"
              value={confirmarSenha}
              onChangeText={setConfirmarSenha}
              secureTextEntry={!mostrarSenha}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!salvando}
            />

            <Pressable
              style={styles.mostrarSenha}
              onPress={() =>
                setMostrarSenha(!mostrarSenha)
              }
              disabled={salvando}
            >
              <Text style={styles.mostrarSenhaTexto}>
                {mostrarSenha
                  ? "Ocultar senhas"
                  : "Mostrar senhas"}
              </Text>
            </Pressable>
          </View>

          <Text style={styles.observacao}>
            * Campos obrigatórios
          </Text>

          <Pressable
            style={[
              styles.botaoSalvar,
              salvando && styles.desabilitado,
            ]}
            onPress={salvarProfessor}
            disabled={salvando}
          >
            {salvando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoSalvarTexto}>
                Cadastrar professor
              </Text>
            )}
          </Pressable>

          <Pressable
            style={styles.botaoCancelar}
            onPress={() => router.back()}
            disabled={salvando}
          >
            <Text style={styles.botaoCancelarTexto}>
              Cancelar
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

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
    fontSize: 27,
    fontWeight: "bold",
  },
  subtitulo: {
    color: "#B9A9CD",
    fontSize: 14,
    marginTop: 10,
    marginBottom: 24,
    lineHeight: 21,
  },
  card: {
    backgroundColor: "#211630",
    borderRadius: 15,
    padding: 18,
    marginBottom: 18,
  },
  secaoTitulo: {
    color: "#E9D5FF",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  descricao: {
    color: "#B9A9CD",
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 10,
  },
  label: {
    color: "#E9D5FF",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 9,
  },
  input: {
    backgroundColor: "#382253",
    borderRadius: 12,
    padding: 15,
    color: "#FFFFFF",
    fontSize: 15,
  },
  mostrarSenha: {
    alignSelf: "flex-end",
    paddingVertical: 13,
  },
  mostrarSenhaTexto: {
    color: "#C084FC",
    fontSize: 13,
    fontWeight: "600",
  },
  observacao: {
    color: "#B9A9CD",
    fontSize: 12,
    marginBottom: 15,
  },
  botaoSalvar: {
    backgroundColor: "#7944D9",
    borderRadius: 12,
    padding: 17,
    alignItems: "center",
  },
  botaoSalvarTexto: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  botaoCancelar: {
    alignItems: "center",
    padding: 16,
    marginTop: 10,
  },
  botaoCancelarTexto: {
    color: "#C4B5D6",
    fontSize: 14,
  },
  desabilitado: {
    opacity: 0.6,
  },
});
