# FitControl – Sistema de Gestão para Centro de Treinamento e Academia
**Projeto Integrado Multidisciplinar IV (PIM IV)**  
**Universidade Paulista (UNIP) – Análise e Desenvolvimento de Sistemas (ADS)**  
*Ano/Semestre: 2026 / 2º Semestre*

---

## 📌 Visão Geral do Projeto

O **FitControl** é uma plataforma corporativa integrada concebida para modernizar a gestão de centros de treinamento, academias e estúdios fitness. A solução adota uma **arquitetura distribuída em camadas (N-Tier)** centrada em uma **API RESTful em ASP.NET Core (.NET 10)**, que atua como o núcleo de inteligência e única fonte de verdade para a aplicação.

Ambas as interfaces front-end (Aplicação Web administrativa e Aplicativo Mobile dos alunos) consomem os serviços da API de forma desacoplada e segura, interagindo com o banco de dados corporativo **Microsoft SQL Server**.

---

## 👥 Equipe e Responsabilidades (PIM IV)

* **Ramon** – **Etapa 6: Arquitetura de Software e Back-End (.NET / C#)**  
  *Concepção da arquitetura em camadas N-Tier, desenvolvimento da API RESTful em ASP.NET Core (.NET 10), injeção de dependências Scoped, ORM com Entity Framework Core, regras de negócio críticas (catraca e matrículas), segurança com hash SHA-256 e documentação viva OpenAPI/Swagger.*

* **Dani** – **Etapas 4 e 5: Front-End Web e Aplicativo Mobile**  
  *Desenvolvimento da interface Web administrativa (painel do gestor e professor) e do aplicativo móvel para os alunos em React Native / Expo (treinos, check-in e financeiro).*

* **Gustavo** – **Etapa 7: Banco de Dados Corporativo (SQL Server)**  
  *Modelagem conceitual (MER), lógica e física, elaboração dos scripts DDL/DML, criação de triggers de integridade e consultas relacionais T-SQL.*

* **Arthur** – **Infraestrutura, Cloud e DevOps**  
  *Planejamento de hospedagem em nuvem, conteinerização com Docker, requisitos de rede e pipeline de implantação contínua.*

---

## 🏛️ Estrutura do Repositório (Monorepo)

```text
FitControl/
├── backend/            # API RESTful central em C# e ASP.NET Core (.NET 10)
│   ├── Controllers/    # 8 Controladores REST com mapeamento semântico HTTP
│   ├── DTOs/           # Objetos de transferência e blindagem de dados
│   ├── Services/       # Camada de domínio (regras de negócio e catraca)
│   ├── Repositories/   # Repository Pattern desacoplado via interfaces
│   ├── Data/           # FitControlContext (Entity Framework Core)
│   └── Program.cs      # Configuração de IoC (Scoped) e pipeline Swagger
│
├── frontend-web/       # Aplicação Web Administrativa (HTML5, CSS3, JavaScript)
│   ├── dashboard.html  # Painel principal do administrador
│   ├── alunos.html     # Gestão e matrícula de alunos
│   ├── treinos.html    # Prescrição de fichas de treino
│   └── presenca.html   # Controle de frequência e catraca
│
├── mobile/             # Aplicativo Mobile do Aluno (React Native / Expo / TypeScript)
│   ├── src/            # Telas (Meu Plano, Meus Treinos, Check-in, Perfil)
│   ├── app.json        # Configuração do projeto Expo
│   └── package.json    # Dependências do app
│
├── database/           # Banco de Dados Relacional (SQL Server)
│   ├── script_FitControl_PIM4_FINAL.sql # Script completo de criação DDL/DML
│   └── *.png           # Diagramas conceituais (MER, Lógico e Físico)
│
├── docs/               # Especificações técnicas e contratos de integração
├── .gitignore          # Filtro de arquivos de compilação e dependências
└── README.md           # Apresentação do projeto e instruções
```

---

## 🚀 Como Executar o Projeto

### 1. Banco de Dados (SQL Server)
1. Abra o **SQL Server Management Studio (SSMS)** ou Azure Data Studio;
2. Abra e execute o arquivo: `database/script_FitControl_PIM4_FINAL.sql`;
3. A base `FitControl_PIM4` será criada com todas as 8 tabelas e dados iniciais populados.

### 2. Back-End (.NET 10 API)
1. Navegue até a pasta `backend/`:
   ```bash
   cd backend
   ```
2. Restaure e compile a solução:
   ```bash
   dotnet restore
   dotnet run
   ```
3. A API estará online em: **`http://localhost:5220`**
4. Acesse a documentação interativa Swagger UI em: **`http://localhost:5220/swagger`**

### 3. Front-End Web
1. Abra a pasta `frontend-web/`;
2. Abra o arquivo `index.html` no seu navegador (ou via extensão *Live Server* no VS Code);
3. As requisições serão direcionadas automaticamente para a API REST local.

### 4. Aplicativo Mobile (React Native / Expo)
1. Navegue até a pasta `mobile/`:
   ```bash
   cd mobile
   ```
2. Instale as dependências locais:
   ```bash
   npm install
   ```
3. Inicie o servidor Expo:
   ```bash
   npx expo start
   ```
4. Leia o QR Code no app **Expo Go** (Android/iOS) ou pressione `w` para abrir no navegador.

---

## 🔒 Segurança e Regras de Negócio Críticas
* **Criptografia SHA-256:** Nenhuma senha transita ou é armazenada em texto plano no banco de dados.
* **Trava da Catraca:** Validação de matrícula ativa e bloqueio de presenças duplicadas na mesma data civil.
* **Matrícula Ativa Exclusiva:** Encerramento automático de planos anteriores ao registrar nova matrícula.
* **Controle por Perfis (RBAC):** Permissões distintas para Administrador, Professor e Aluno.

---
*FitControl – Universidade Paulista (UNIP) – PIM IV (2026)*
