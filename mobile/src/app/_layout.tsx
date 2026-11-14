
import {
  DarkTheme,
  ThemeProvider,
} from "@react-navigation/native";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <ThemeProvider value={DarkTheme}>
      <StatusBar style="light" />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: "#10091C",
          },
        }}
      >
        {/* LOGIN */}
        <Stack.Screen name="index" />

        {/* DASHBOARD DO ALUNO */}
        <Stack.Screen
          name="dashboard"
          options={{
            gestureEnabled: false,
          }}
        />

        {/* DASHBOARD ADMINISTRATIVO */}
        <Stack.Screen
          name="admin-dashboard"
          options={{
            gestureEnabled: false,
          }}
        />

        {/* GERENCIAMENTO DE ALUNOS */}
        <Stack.Screen name="admin-alunos" />

        {/* CADASTRO DE NOVOS ALUNOS */}
        <Stack.Screen name="admin-cadastrar-aluno" />

        {/* GERENCIAMENTO DE PLANOS */}
        <Stack.Screen name="admin-planos" />

        {/* CADASTRO DE PLANOS */}
        <Stack.Screen name="admin-cadastrar-plano" />

        {/* EDIÇÃO DE PLANOS */}
        <Stack.Screen name="admin-editar-plano" />

        {/* TELAS DO ALUNO */}
        <Stack.Screen name="meu-plano" />
        <Stack.Screen name="meus-treinos" />
        <Stack.Screen name="minha-presenca" />
        <Stack.Screen name="meu-perfil" />
      </Stack>
    </ThemeProvider>
  );
}
