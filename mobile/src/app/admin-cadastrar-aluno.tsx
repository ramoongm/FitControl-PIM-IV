
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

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
    obterTipoUsuario,
    obterToken,
} from "../services/auth";

import {
    cadastrarAlunoAdmin,
} from "../services/admin-alunos";

export default function AdminCadastrarAlunoScreen() {
  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [nascimento, setNascimento] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const [carregando, setCarregando] = useState(false);
  const [verificando, setVerificando] = useState(true);

  // PROTEGER A TELA ADMINISTRATIVA
  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function verificarAcesso() {
        try {
          const token = await obterToken();
          const perfil = (
            (await obterTipoUsuario()) || ""
          ).trim().toLowerCase();

          if (!ativo) return;

          if (
            !token ||
            (perfil !== "admin" &&
              perfil !== "administrador")
          ) {
            router.replace("/");
            return;
          }

          setVerificando(false);
        } catch {
          if (ativo) {
            router.replace("/");
          }
        }
      }

      verificarAcesso();

      return () => {
        ativo = false;
      };
    }, [])
  );

  function somenteNumeros(valor: string) {
    return valor.replace(/\D/g, "");
  }

  function formatarCpf(valor: string) {
    const numeros = somenteNumeros(valor).slice(0, 11);

    return numeros
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d)/, ".$1-$2");
  }

  function formatarTelefone(valor: string) {
    const numeros = somenteNumeros(valor).slice(0, 11);

    if (numeros.length <= 2) return numeros;

    if (numeros.length <= 6) {
      return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;
    }

    if (numeros.length <= 10) {
      return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 6)}-${numeros.slice(6)}`;
    }

    return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7)}`;
  }

  function formatarNascimento(valor: string) {
    const numeros = somenteNumeros(valor).slice(0, 8);

    if (numeros.length <= 2) return numeros;

    if (numeros.length <= 4) {
      return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
    }

    return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
  }

  function converterData(valor: string): string | null {
    const partes = valor.split("/");

    if (partes.length !== 3) return null;

    const [diaTexto, mesTexto, anoTexto] = partes;

    if (
      diaTexto.length !== 2 ||
      mesTexto.length !== 2 ||
      anoTexto.length !== 4
    ) {
      return null;
    }

    const dia = Number(diaTexto);
    const mes = Number(mesTexto);
    const ano = Number(anoTexto);

    const data = new Date(Date.UTC(ano, mes - 1, dia));

    if (
      data.getUTCFullYear() !== ano ||
      data.getUTCMonth() !== mes - 1 ||
      data.getUTCDate() !== dia ||
      ano < 1900 ||
      data.getTime() > Date.now()
    ) {
      return null;
    }

    return `${anoTexto}-${mesTexto}-${diaTexto}T00:00:00`;
  }

  function validarCpf(valor: string) {
    const numeros = somenteNumeros(valor);

    if (numeros.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(numeros)) return false;

    for (let etapa = 9; etapa <= 10; etapa++) {
      let soma = 0;

      for (let i = 0; i < etapa; i++) {
        soma += Number(numeros[i]) * (etapa + 1 - i);
      }

      const resto = (soma * 10) % 11;
      const digito = resto === 10 ? 0 : resto;

      if (digito !== Number(numeros[etapa])) {
        return false;
      }
    }

    return true;
  }

  async function cadastrar() {
    if (carregando) return;

    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim().toLowerCase();
    const cpfLimpo = somenteNumeros(cpf);
    const telefoneLimpo = somenteNumeros(telefone);
    const dataConvertida = converterData(nascimento);

    if (
      !nomeLimpo ||
      !cpfLimpo ||
      !emailLimpo ||
      !nascimento.trim() ||
      !senha
    ) {
      Alert.alert(
        "Campos obrigatórios",
        "Preencha nome, CPF, e-mail, data de nascimento e senha."
      );
      return;
    }

    if (!validarCpf(cpfLimpo)) {
      Alert.alert(
        "CPF inválido",
        "Informe um CPF válido."
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
      Alert.alert(
        "E-mail inválido",
        "Informe um endereço de e-mail válido."
      );
      return;
    }

    if (
      telefoneLimpo &&
      telefoneLimpo.length !== 10 &&
      telefoneLimpo.length !== 11
    ) {
      Alert.alert(
        "Telefone inválido",
        "Informe um telefone com DDD."
      );
      return;
    }

    if (!dataConvertida) {
      Alert.alert(
        "Data inválida",
        "Informe uma data de nascimento válida no formato DD/MM/AAAA."
      );
      return;
    }

    if (senha.length < 8) {
      Alert.alert(
        "Senha inválida",
        "A senha deve ter pelo menos 8 caracteres."
      );
      return;
    }

    setCarregando(true);

    try {
      const resultado = await cadastrarAlunoAdmin({
        nome: nomeLimpo,
        cpf: cpfLimpo,
        email: emailLimpo,
        telefone: telefoneLimpo || null,
        dataNascimento: dataConvertida,
        senha,
      });

      setSenha("");

      Alert.alert(
        "Cadastro realizado! 💜",
        resultado.mensagem ||
          "Aluno cadastrado com sucesso.",
        [
          {
            text: "Ver alunos",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Erro ao cadastrar",
        error instanceof Error
          ? error.message
          : "Não foi possível cadastrar o aluno."
      );
    } finally {
      setCarregando(false);
    }
  }

  if (verificando) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.carregamento}>
          <ActivityIndicator
            size="large"
            color="#A855F7"
          />
          <Text style={styles.carregamentoTexto}>
            Verificando acesso...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "bottom"]}
    >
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
            disabled={carregando}
          >
            <Text style={styles.voltarTexto}>
              ← Voltar
            </Text>
          </Pressable>

          <Text style={styles.titulo}>
            Cadastrar Aluno
          </Text>

          <Text style={styles.subtitulo}>
            Preencha os dados para criar uma nova conta no FitControl.
          </Text>

          <View style={styles.cardDestaque}>
            <Text style={styles.destaqueTitulo}>
              Novo cadastro
            </Text>
            <Text style={styles.destaqueTexto}>
              Os campos marcados com * são obrigatórios.
            </Text>
          </View>

          <View style={styles.formulario}>
            <Text style={styles.secaoTitulo}>
              Dados pessoais
            </Text>

            <Text style={styles.label}>
              Nome completo *
            </Text>
            <TextInput
              style={styles.input}
              value={nome}
              onChangeText={setNome}
              placeholder="Nome do aluno"
              placeholderTextColor="#8B8498"
              autoCapitalize="words"
              editable={!carregando}
            />

            <Text style={styles.label}>
              CPF *
            </Text>
            <TextInput
              style={styles.input}
              value={cpf}
              onChangeText={(texto) => setCpf(formatarCpf(texto))}
              placeholder="000.000.000-00"
              placeholderTextColor="#8B8498"
              keyboardType="numeric"
              maxLength={14}
              editable={!carregando}
            />

            <Text style={styles.label}>
              Data de nascimento *
            </Text>
            <TextInput
              style={styles.input}
              value={nascimento}
              onChangeText={(texto) =>
                setNascimento(formatarNascimento(texto))
              }
              placeholder="DD/MM/AAAA"
              placeholderTextColor="#8B8498"
              keyboardType="numeric"
              maxLength={10}
              editable={!carregando}
            />

            <Text style={styles.label}>
              Telefone
            </Text>
            <TextInput
              style={styles.input}
              value={telefone}
              onChangeText={(texto) =>
                setTelefone(formatarTelefone(texto))
              }
              placeholder="(11) 99999-9999"
              placeholderTextColor="#8B8498"
              keyboardType="phone-pad"
              maxLength={15}
              editable={!carregando}
            />

            <View style={styles.divisor} />

            <Text style={styles.secaoTitulo}>
              Dados de acesso
            </Text>

            <Text style={styles.label}>
              E-mail *
            </Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="aluno@email.com"
              placeholderTextColor="#8B8498"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!carregando}
            />

            <Text style={styles.label}>
              Senha inicial *
            </Text>

            <View style={styles.senhaContainer}>
              <TextInput
                style={styles.inputSenha}
                value={senha}
                onChangeText={setSenha}
                placeholder="Mínimo de 8 caracteres"
                placeholderTextColor="#8B8498"
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!carregando}
              />

              <Pressable
                style={styles.mostrarBotao}
                onPress={() => setMostrarSenha(!mostrarSenha)}
                disabled={carregando}
              >
                <Text style={styles.mostrarTexto}>
                  {mostrarSenha ? "Ocultar" : "Mostrar"}
                </Text>
              </Pressable>
            </View>

            <Text style={styles.ajuda}>
              Utilize uma senha temporária com pelo menos 8 caracteres.
            </Text>

            <Pressable
              style={[
                styles.botaoCadastrar,
                carregando && styles.botaoDesabilitado,
              ]}
              onPress={cadastrar}
              disabled={carregando}
            >
              {carregando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.botaoTexto}>
                  Cadastrar aluno
                </Text>
              )}
            </Pressable>
          </View>

          <Text style={styles.rodape}>
            FitControl Admin • 2026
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

  carregamento: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  carregamentoTexto: {
    color: "#C4B5D6",
    marginTop: 14,
  },

  conteudo: {
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 40,
  },

  voltar: {
    alignSelf: "flex-start",
    paddingVertical: 6,
    marginBottom: 25,
  },

  voltarTexto: {
    color: "#E9D5FF",
    fontSize: 15,
    fontWeight: "700",
  },

  titulo: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "800",
  },

  subtitulo: {
    color: "#B9A8CC",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 9,
    marginBottom: 25,
  },

  cardDestaque: {
    backgroundColor: "#7027B7",
    borderRadius: 19,
    padding: 22,
    marginBottom: 22,
  },

  destaqueTitulo: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
    marginBottom: 8,
  },

  destaqueTexto: {
    color: "#E9D5FF",
    fontSize: 13,
    lineHeight: 20,
  },

  formulario: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 22,
  },

  secaoTitulo: {
    color: "#21132F",
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 22,
  },

  label: {
    color: "#31243D",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },

  input: {
    height: 52,
    backgroundColor: "#FCFAFF",
    borderWidth: 1,
    borderColor: "#E4D7F5",
    borderRadius: 12,
    paddingHorizontal: 14,
    color: "#21132F",
    fontSize: 15,
    marginBottom: 20,
  },

  divisor: {
    height: 1,
    backgroundColor: "#EEE7F5",
    marginBottom: 24,
    marginTop: 5,
  },

  senhaContainer: {
    height: 52,
    backgroundColor: "#FCFAFF",
    borderWidth: 1,
    borderColor: "#E4D7F5",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
  },

  inputSenha: {
    flex: 1,
    paddingHorizontal: 14,
    fontSize: 15,
    color: "#21132F",
  },

  mostrarBotao: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },

  mostrarTexto: {
    color: "#9333EA",
    fontSize: 12,
    fontWeight: "700",
  },

  ajuda: {
    color: "#746B80",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 9,
  },

  botaoCadastrar: {
    backgroundColor: "#9333EA",
    borderRadius: 13,
    height: 54,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 27,
  },

  botaoDesabilitado: {
    opacity: 0.65,
  },

  botaoTexto: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },

  rodape: {
    color: "#A99BB9",
    textAlign: "center",
    fontSize: 12,
    marginTop: 32,
  },
});
