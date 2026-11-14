
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import {
  alunoEstaAutenticado,
} from "../services/auth";

import {
  consultarMeuPerfil,
} from "../services/alunos";

import type {
  PerfilAluno,
} from "../services/alunos";

export default function MeuPerfilScreen() {
  const [perfil, setPerfil] =
    useState<PerfilAluno | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [atualizacao, setAtualizacao] = useState(0);

  // CONSULTAR OS DADOS DO ALUNO
  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregarPerfil() {
        setCarregando(true);
        setErro("");
        setPerfil(null);

        try {
          const autenticado =
            await alunoEstaAutenticado();

          if (!ativo) return;

          if (!autenticado) {
            router.replace("/");
            return;
          }

          const dados = await consultarMeuPerfil();

          if (ativo) {
            setPerfil(dados);
          }
        } catch (error) {
          if (ativo) {
            setErro(
              error instanceof Error
                ? error.message
                : "Não foi possível carregar seu perfil."
            );
          }
        } finally {
          if (ativo) {
            setCarregando(false);
          }
        }
      }

      carregarPerfil();

      return () => {
        ativo = false;
      };
    }, [atualizacao])
  );

  // FORMATAR DATAS
  function formatarData(data?: string | null) {
    if (!data) return "Não informada";

    const partes = data.slice(0, 10).split("-");

    if (partes.length !== 3) {
      return "Não informada";
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  // OCULTAR PARTE DO CPF
  function ocultarCpf(cpf?: string | null) {
    if (!cpf) return "Não informado";

    const numeros = cpf.replace(/\D/g, "");

    if (numeros.length !== 11) {
      return "CPF cadastrado";
    }

    return `***.${numeros.slice(3, 6)}.${numeros.slice(6, 9)}-**`;
  }

  function exibirTexto(valor?: string | null) {
    return valor?.trim() || "Não informado";
  }

  // INICIAIS DO NOME
  function obterIniciais(nome: string) {
    const partes = nome.trim().split(/\s+/);

    if (!partes[0]) return "FC";

    const primeira = partes[0][0] || "";

    const ultima =
      partes.length > 1
        ? partes[partes.length - 1][0]
        : "";

    return (primeira + ultima).toUpperCase();
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "bottom"]}
    >
      <ScrollView
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
      >
        {/* BOTÃO VOLTAR */}
        <Pressable
          style={styles.voltar}
          onPress={() => router.back()}
        >
          <Text style={styles.voltarTexto}>
            ← Voltar
          </Text>
        </Pressable>

        {/* CABEÇALHO */}
        <Text style={styles.titulo}>
          Meu Perfil
        </Text>

        <Text style={styles.subtitulo}>
          Consulte seus dados cadastrados no FitControl.
        </Text>

        {/* CARREGAMENTO */}
        {carregando ? (
          <View style={styles.estado}>
            <ActivityIndicator
              size="large"
              color="#A855F7"
            />

            <Text style={styles.estadoTexto}>
              Carregando seu perfil...
            </Text>
          </View>
        ) : erro ? (
          /* ERRO */
          <View style={styles.cardBranco}>
            <Text style={styles.secaoTitulo}>
              Não foi possível consultar seu perfil
            </Text>

            <Text style={styles.textoSecundario}>
              {erro}
            </Text>

            <Pressable
              style={styles.botao}
              onPress={() =>
                setAtualizacao((n) => n + 1)
              }
            >
              <Text style={styles.botaoTexto}>
                Tentar novamente
              </Text>
            </Pressable>
          </View>
        ) : perfil ? (
          <>
            {/* CARTÃO PRINCIPAL */}
            <View style={styles.cardRoxo}>
              <View style={styles.avatar}>
                <Text style={styles.avatarTexto}>
                  {obterIniciais(perfil.nome)}
                </Text>
              </View>

              <Text style={styles.nomeAluno}>
                {perfil.nome}
              </Text>

              <Text style={styles.emailAluno}>
                {exibirTexto(perfil.email)}
              </Text>

              <View style={styles.statusBox}>
                <Text style={styles.statusTexto}>
                  {perfil.ativo
                    ? "● Cadastro ativo"
                    : "● Cadastro inativo"}
                </Text>
              </View>
            </View>

            {/* DADOS PESSOAIS */}
            <View style={styles.cardBranco}>
              <Text style={styles.secaoTitulo}>
                Dados pessoais
              </Text>

              <Text style={styles.label}>
                Nome completo
              </Text>

              <Text style={styles.valor}>
                {exibirTexto(perfil.nome)}
              </Text>

              <View style={styles.divisor} />

              <Text style={styles.label}>
                CPF
              </Text>

              <Text style={styles.valor}>
                {ocultarCpf(perfil.cpf)}
              </Text>

              <View style={styles.divisor} />

              <Text style={styles.label}>
                Data de nascimento
              </Text>

              <Text style={styles.valor}>
                {formatarData(perfil.dataNascimento)}
              </Text>

              <View style={styles.divisor} />

              <Text style={styles.label}>
                Telefone
              </Text>

              <Text style={styles.valor}>
                {exibirTexto(perfil.telefone)}
              </Text>
            </View>

            {/* DADOS DA CONTA */}
            <View style={styles.cardBranco}>
              <Text style={styles.secaoTitulo}>
                Dados da conta
              </Text>

              <Text style={styles.label}>
                E-mail
              </Text>

              <Text style={styles.valor}>
                {exibirTexto(perfil.email)}
              </Text>

              <View style={styles.divisor} />

              <Text style={styles.label}>
                Data de cadastro
              </Text>

              <Text style={styles.valor}>
                {formatarData(perfil.dataCadastro)}
              </Text>

              <View style={styles.divisor} />

              <Text style={styles.label}>
                Situação do cadastro
              </Text>

              <Text
                style={[
                  styles.valor,
                  perfil.ativo
                    ? styles.ativo
                    : styles.inativo,
                ]}
              >
                {perfil.ativo ? "Ativo" : "Inativo"}
              </Text>
            </View>

            {/* AVISO */}
            <Text style={styles.aviso}>
              Para alterar seus dados cadastrais,
              entre em contato com a administração
              da academia.
            </Text>
          </>
        ) : (
          <View style={styles.cardBranco}>
            <Text style={styles.secaoTitulo}>
              Perfil não encontrado
            </Text>

            <Text style={styles.textoSecundario}>
              Não encontramos dados vinculados à sua conta.
            </Text>
          </View>
        )}

        {/* RODAPÉ */}
        <Text style={styles.rodape}>
          FitControl Mobile • 2026
        </Text>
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
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 35,
  },

  voltar: {
    marginBottom: 24,
    alignSelf: "flex-start",
    paddingVertical: 5,
  },

  voltarTexto: {
    color: "#E9D5FF",
    fontSize: 15,
    fontWeight: "700",
  },

  titulo: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
  },

  subtitulo: {
    color: "#B9A8CC",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 28,
  },

  estado: {
    alignItems: "center",
    paddingVertical: 55,
  },

  estadoTexto: {
    color: "#C4B5D6",
    marginTop: 15,
  },

  cardRoxo: {
    backgroundColor: "#7027B7",
    borderRadius: 22,
    padding: 26,
    alignItems: "center",
    marginBottom: 20,
  },

  avatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: "#F3E8FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },

  avatarTexto: {
    color: "#7027B7",
    fontSize: 29,
    fontWeight: "900",
  },

  nomeAluno: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
  },

  emailAluno: {
    color: "#E9D5FF",
    fontSize: 14,
    marginTop: 9,
    textAlign: "center",
  },

  statusBox: {
    backgroundColor: "rgba(255,255,255,0.16)",
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    marginTop: 19,
  },

  statusTexto: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

  cardBranco: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    marginBottom: 18,
  },

  secaoTitulo: {
    color: "#21132F",
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 23,
  },

  label: {
    color: "#746B80",
    fontSize: 13,
    marginBottom: 7,
  },

  valor: {
    color: "#21132F",
    fontSize: 16,
    fontWeight: "700",
  },

  divisor: {
    height: 1,
    backgroundColor: "#EEE7F5",
    marginVertical: 18,
  },

  ativo: {
    color: "#15803D",
  },

  inativo: {
    color: "#B91C1C",
  },

  textoSecundario: {
    color: "#746B80",
    fontSize: 14,
    lineHeight: 22,
  },

  botao: {
    backgroundColor: "#9333EA",
    borderRadius: 12,
    padding: 15,
    marginTop: 22,
    alignItems: "center",
  },

  botaoTexto: {
    color: "#FFFFFF",
    fontWeight: "800",
  },

  aviso: {
    color: "#B9A8CC",
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 8,
  },

  rodape: {
    color: "#A99BB9",
    fontSize: 12,
    textAlign: "center",
    marginTop: 35,
  },
});
