# Guia Conceitual do Back-End (FitControl)

Este guia foi elaborado para ajudar você a apresentar a parte de **Back-end em C# (ASP.NET Core)** do projeto **FitControl** para a banca acadêmica de forma conceitual, focando na lógica de negócio e na arquitetura simplificada.

---

## 1. Como o Sistema foi Pensado?

O **FitControl** foi planejado para resolver um problema comum em academias: a desorganização de dados (alunos, treinos, pagamentos e presenças) que muitas vezes ainda são mantidos em planilhas ou papel.

Para construir a solução, pensamos em um sistema **desacoplado**. Ou seja, a interface visual (as telas que o usuário mexe no front-end) e as regras que fazem o sistema funcionar por trás (banco de dados, validações e permissões no back-end) são totalmente separadas. Se precisarmos mudar o design visual das telas do front-end amanhã, o back-end em C# continua funcionando sem precisar de qualquer alteração.

---

## 2. A Integração (Como as partes conversam)

Para explicar como o Front-End, o Back-End e o Banco de Dados se comunicam, imagine o funcionamento de um **Restaurante**:

*   **Cliente / Cardápio (Front-End - HTML/CSS/JS)**: É a parte visual. É a mesa onde o usuário senta e escolhe o que quer fazer (ex: ver a ficha de treino). Ele olha para o cardápio e faz o pedido.
*   **Garçom (API REST)**: É o meio de comunicação. Quando o usuário clica em "Ver Treino", o Front-End faz um pedido ao **Garçom (API REST)**. A API pega esse pedido e o leva para a cozinha.
*   **Cozinheiro (Back-End - C#)**: É quem recebe o pedido e aplica as receitas. Ele prepara os dados seguindo as regras da academia (ex: "Verificar se o aluno tem matrícula ativa antes de liberar o treino").
*   **Ajudante (Entity Framework - ORM)**: O cozinheiro não vai até a despensa buscar os ingredientes diretamente. Ele pede para o **Ajudante (EF Core)**. O ajudante traduz a linguagem do cozinheiro (C#) para a linguagem da despensa (SQL).
*   **Despensa (Banco de Dados - SQL Server)**: É o local onde guardamos todos os ingredientes com segurança (tabelas de Alunos, Treinos, Pagamentos, etc.).

### O que é uma API REST?
Uma **API REST** é um padrão de comunicação que usa a internet (protocolo HTTP) para permitir que sistemas diferentes conversem. No nosso caso, o Front-End envia requisições padronizadas:
*   **GET**: "Garçom, me traga os dados dos alunos."
*   **POST**: "Garçom, cadastre este novo aluno que preenchi no formulário."
*   **PUT**: "Garçom, atualize os dados deste plano."
*   **DELETE**: "Garçom, remova este treino."

---

## 3. O SOLID Explicado de Forma Simples

O **SOLID** é um conjunto de 5 boas práticas de programação. No FitControl, focamos fortemente em duas delas para manter o código limpo:

1.  **S - Responsabilidade Única (Single Responsibility Principle)**: Cada classe deve fazer apenas uma coisa e fazê-la muito bem. Dividimos o sistema em especialistas: um arquivo cuida apenas de receber as requisições (Controller), outro cuida apenas de validar as regras de negócio (Service) e um terceiro lida apenas com banco de dados (Repository).
2.  **D - Inversão de Dependência (Dependency Inversion Principle)**: As classes dependem de "contratos" (Interfaces) e não de classes físicas. A nossa classe de serviço não chama diretamente o banco de dados. Ela chama uma Interface. Se decidirmos mudar a forma como salvamos os dados, basta criarmos outra classe que siga o mesmo contrato.

---

## 4. Segurança e Controle de Acesso

A segurança do sistema é feita em dois níveis principais:

### A. O Guarda de Trânsito da API (CORS)
Como o Front-End e o Back-End rodam em locais diferentes, por padrão a internet bloqueia essa conversa por segurança. Nós ativamos o **CORS (Cross-Origin Resource Sharing)**, que funciona como um guarda de trânsito que avisa à API: *"Pode aceitar requisições desse endereço de Front-End, ele é seguro"*.

### B. Perfis de Usuário (Controle de Acesso)
O sistema foi pensado com **três perfis**: **Aluno**, **Professor** e **Admin**. A lógica garante que o Aluno consiga apenas ver os seus treinos e mensalidades, enquanto o Professor gerencia presença e prescreve treinos, e o Admin gerencia todo o sistema.

---

## 5. Guia Rápido de "Perguntas e Respostas" para a Banca

### Pergunta 1: "O que é o Entity Framework e por que vocês usaram?"
> **Resposta:** *"O Entity Framework Core é uma ferramenta (ORM) que conecta o C# ao banco de dados SQL Server. Em vez de escrevermos códigos de banco (SQL) gigantescos e difíceis de ler misturados no código C#, nós programamos em C# normal (orientado a objetos), e o Entity Framework traduz isso e salva no banco de dados automaticamente. Isso agiliza muito o desenvolvimento e evita erros de digitação."*

### Pergunta 2: "Por que vocês separaram em 'Controller', 'Service' e 'Repository'?"
> **Resposta:** *"Para organizar o projeto e facilitar a manutenção. Se o sistema der um erro no banco de dados, sabemos exatamente que o problema está na camada de Repository. Se for uma regra que falhou (como aceitar um aluno sem CPF), o erro está em Service. Se for uma rota que não está abrindo, está na Controller. Isso torna o sistema muito mais profissional e fácil de corrigir."*

### Pergunta 3: "O que foi mais difícil na integração do Front-End com o Back-End?"
> **Resposta:** *"O maior desafio inicial foi garantir que a comunicação de rede (CORS) e a conversão dos dados estivessem corretas. O front-end envia formulários de texto em formato JSON pela internet, e o back-end em C# precisa ler isso, transformar em objetos C#, validar as regras e só depois salvar. Ajustar essas engrenagens para que conversassem de forma fluida foi um ótimo aprendizado de integração de sistemas."*

---

💡 **Dica de Ouro para a Apresentação:**
Evite ler linhas de código para os professores. Em vez disso, explique o **conceito** por trás do projeto. Use a analogia do restaurante se for falar sobre como o front-end e o back-end se comunicam. Professores valorizam muito quando o aluno sabe explicar **como o sistema resolve o problema do cliente** e a lógica por trás das decisões.
