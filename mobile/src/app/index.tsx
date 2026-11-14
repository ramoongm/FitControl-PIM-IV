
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

import {
  encerrarSessao,
  realizarLogin,
} from "../services/auth";

export default function LoginScreen() {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);

  async function entrar() {
    const email = usuario.trim();

    if (!email || !senha.trim()) {
      Alert.alert(
        "Campos obrigatórios",
        "Informe seu e-mail e sua senha."
      );
      return;
    }

    if (
      !email.includes("@") ||
      !email.split("@")[1]?.includes(".")
    ) {
      Alert.alert(
        "E-mail inválido",
        "Informe um endereço de e-mail válido."
      );
      return;
    }

    if (carregando) return;

    setCarregando(true);

    try {
      const resultado = await realizarLogin(email, senha);

      if (!resultado.sucesso || !resultado.token) {
        throw new Error(
          resultado.mensagem ||
            "Não foi possível autenticar sua conta."
        );
      }

      const perfil = (resultado.tipoUsuario || "")
        .trim()
        .toLowerCase();

      if (perfil === "aluno") {
        setSenha("");
        setUsuario("");

        router.replace("/dashboard");
        return;
      }

      if (
        perfil === "admin" ||
        perfil === "administrador"
      ) {
        setSenha("");
        setUsuario("");

        router.replace("/admin-dashboard");
        return;
      }

      await encerrarSessao();

      Alert.alert(
        "Acesso restrito",
        "Seu perfil não possui acesso ao FitControl Mobile."
      );
    } catch (erro) {
      const mensagem =
        erro instanceof Error
          ? erro.message
          : "Não foi possível realizar o login.";

      console.error(
        "Erro na autenticação do FitControl:",
        mensagem
      );

      Alert.alert(
        "Não foi possível entrar",
        mensagem
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "bottom"]}
    >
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
          {/* LOGO */}
          <View style={styles.logoContainer}>
            <Text style={styles.logo}>
              Fit
              <Text style={styles.logoDestaque}>
                Control
              </Text>
            </Text>

            <Text style={styles.subtitulo}>
              Sua academia na palma da mão
            </Text>
          </View>

          {/* LOGIN */}
          <View style={styles.card}>
            <View style={styles.iconeContainer}>
              <Text style={styles.icone}>◆</Text>
            </View>

            <Text style={styles.titulo}>
              Bem-vindo!
            </Text>

            <Text style={styles.descricao}>
              Acesse sua conta para acompanhar seus
              treinos ou gerenciar sua academia.
            </Text>

            <Text style={styles.label}>
              E-mail
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Digite seu e-mail"
              placeholderTextColor="#8B8498"
              value={usuario}
              onChangeText={setUsuario}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              editable={!carregando}
              returnKeyType="next"
            />

            <Text style={styles.label}>
              Senha
            </Text>

            <View style={styles.senhaContainer}>
              <TextInput
                style={styles.inputSenha}
                placeholder="Digite sua senha"
                placeholderTextColor="#8B8498"
                value={senha}
                onChangeText={setSenha}
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="password"
                editable={!carregando}
                returnKeyType="done"
                onSubmitEditing={entrar}
              />

              <Pressable
                onPress={() =>
                  setMostrarSenha(!mostrarSenha)
                }
                style={styles.botaoMostrar}
                disabled={carregando}
              >
                <Text style={styles.textoMostrar}>
                  {mostrarSenha
                    ? "Ocultar"
                    : "Mostrar"}
                </Text>
              </Pressable>
            </View>

            <Pressable
              style={[
                styles.botaoEntrar,
                carregando && styles.botaoDesabilitado,
              ]}
              onPress={entrar}
              disabled={carregando}
            >
              {carregando ? (
                <View style={styles.carregandoContainer}>
                  <ActivityIndicator
                    color="#FFFFFF"
                    size="small"
                  />

                  <Text style={styles.textoBotao}>
                    Entrando...
                  </Text>
                </View>
              ) : (
                <Text style={styles.textoBotao}>
                  Entrar
                </Text>
              )}
            </Pressable>

            <Text style={styles.rodapeCard}>
              Tecnologia para uma academia mais conectada.
            </Text>
          </View>

          <Text style={styles.rodape}>
            FitControl Mobile • 2026
          </Text>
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
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 40,
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: 36,
  },

  logo: {
    fontSize: 38,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: -1,
  },

  logoDestaque: {
    color: "#A855F7",
  },

  subtitulo: {
    color: "#C4B5D6",
    fontSize: 14,
    marginTop: 10,
    textAlign: "center",
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 25,
    elevation: 8,
  },

  iconeContainer: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: "#F3E8FF",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  icone: {
    fontSize: 30,
    color: "#9333EA",
  },

  titulo: {
    fontSize: 27,
    fontWeight: "800",
    color: "#1B102B",
    textAlign: "center",
  },

  descricao: {
    fontSize: 14,
    color: "#746B80",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 28,
  },

  label: {
    color: "#31243D",
    fontWeight: "700",
    marginBottom: 8,
    fontSize: 14,
  },

  input: {
    height: 52,
    borderWidth: 1,
    borderColor: "#E4D7F5",
    backgroundColor: "#FCFAFF",
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 15,
    color: "#20112E",
    marginBottom: 20,
  },

  senhaContainer: {
    height: 52,
    borderWidth: 1,
    borderColor: "#E4D7F5",
    backgroundColor: "#FCFAFF",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
  },

  inputSenha: {
    flex: 1,
    paddingHorizontal: 15,
    fontSize: 15,
    color: "#20112E",
  },

  botaoMostrar: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },

  textoMostrar: {
    color: "#9333EA",
    fontSize: 12,
    fontWeight: "700",
  },

  botaoEntrar: {
    height: 54,
    borderRadius: 13,
    backgroundColor: "#9333EA",
    alignItems: "center",
    justifyContent: "center",
  },

  botaoDesabilitado: {
    opacity: 0.7,
  },

  carregandoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  textoBotao: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },

  rodapeCard: {
    fontSize: 12,
    color: "#8B8498",
    textAlign: "center",
    marginTop: 24,
  },

  rodape: {
    color: "#A99BB9",
    fontSize: 12,
    textAlign: "center",
    marginTop: 30,
  },
});
