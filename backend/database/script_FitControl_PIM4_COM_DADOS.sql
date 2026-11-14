USE [FitControl_PIM4]
GO
/****** Objeto:  Table [dbo].[Aluno]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Aluno](
	[AlunoId] [int] IDENTITY(1,1) NOT NULL,
	[UsuarioId] [int] NOT NULL,
	[Nome] [varchar](100) NOT NULL,
	[Cpf] [varchar](14) NOT NULL,
	[Telefone] [varchar](20) NULL,
	[DataNascimento] [date] NOT NULL,
	[DataCadastro] [date] NOT NULL,
	[Ativo] [bit] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[AlunoId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
UNIQUE NONCLUSTERED 
(
	[Cpf] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Objeto:  Table [dbo].[Matricula]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Matricula](
	[MatriculaId] [int] IDENTITY(1,1) NOT NULL,
	[AlunoId] [int] NOT NULL,
	[PlanoId] [int] NOT NULL,
	[DataInicio] [date] NOT NULL,
	[DataFim] [date] NULL,
	[Status] [varchar](20) NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[MatriculaId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Objeto:  Table [dbo].[Pagamento]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Pagamento](
	[PagamentoId] [int] IDENTITY(1,1) NOT NULL,
	[MatriculaId] [int] NOT NULL,
	[Valor] [decimal](10, 2) NOT NULL,
	[DataPagamento] [date] NULL,
	[MesReferencia] [varchar](7) NOT NULL,
	[Status] [varchar](20) NOT NULL,
	[MetodoPagamento] [varchar](20) NULL,
PRIMARY KEY CLUSTERED 
(
	[PagamentoId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_Pagamento_Matricula_Mes] UNIQUE NONCLUSTERED 
(
	[MatriculaId] ASC,
	[MesReferencia] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Objeto:  Table [dbo].[Plano]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Plano](
	[PlanoId] [int] IDENTITY(1,1) NOT NULL,
	[Nome] [varchar](100) NOT NULL,
	[DuracaoMeses] [int] NOT NULL,
	[Valor] [decimal](10, 2) NOT NULL,
	[Ativo] [bit] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[PlanoId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Objeto:  Table [dbo].[Presenca]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Presenca](
	[PresencaId] [int] IDENTITY(1,1) NOT NULL,
	[AlunoId] [int] NOT NULL,
	[Data] [date] NOT NULL,
	[Status] [varchar](20) NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[PresencaId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_Presenca_Aluno_Data] UNIQUE NONCLUSTERED 
(
	[AlunoId] ASC,
	[Data] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Objeto:  Table [dbo].[Professor]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Professor](
	[ProfessorId] [int] IDENTITY(1,1) NOT NULL,
	[UsuarioId] [int] NOT NULL,
	[Nome] [varchar](100) NOT NULL,
	[Especialidade] [varchar](100) NULL,
	[Telefone] [varchar](20) NULL,
	[Ativo] [bit] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[ProfessorId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Objeto:  Table [dbo].[Treino]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Treino](
	[TreinoId] [int] IDENTITY(1,1) NOT NULL,
	[AlunoId] [int] NOT NULL,
	[ProfessorId] [int] NOT NULL,
	[Descricao] [varchar](max) NOT NULL,
	[DataCriacao] [datetime] NOT NULL,
	[Ativo] [bit] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[TreinoId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Objeto:  Table [dbo].[Usuario]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Usuario](
	[UsuarioId] [int] IDENTITY(1,1) NOT NULL,
	[Nome] [varchar](100) NOT NULL,
	[Email] [varchar](100) NOT NULL,
	[Senha] [varchar](255) NOT NULL,
	[TipoUsuario] [varchar](20) NOT NULL,
	[Ativo] [bit] NOT NULL,
	[DataCriacao] [datetime] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[UsuarioId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
UNIQUE NONCLUSTERED 
(
	[Email] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
ALTER TABLE [dbo].[Aluno] ADD  DEFAULT ((1)) FOR [Ativo]
GO
ALTER TABLE [dbo].[Plano] ADD  DEFAULT ((1)) FOR [Ativo]
GO
ALTER TABLE [dbo].[Professor] ADD  DEFAULT ((1)) FOR [Ativo]
GO
ALTER TABLE [dbo].[Treino] ADD  DEFAULT (getdate()) FOR [DataCriacao]
GO
ALTER TABLE [dbo].[Treino] ADD  DEFAULT ((1)) FOR [Ativo]
GO
ALTER TABLE [dbo].[Usuario] ADD  DEFAULT ((1)) FOR [Ativo]
GO
ALTER TABLE [dbo].[Usuario] ADD  DEFAULT (getdate()) FOR [DataCriacao]
GO
ALTER TABLE [dbo].[Aluno]  WITH CHECK ADD  CONSTRAINT [FK_Aluno_Usuario] FOREIGN KEY([UsuarioId])
REFERENCES [dbo].[Usuario] ([UsuarioId])
GO
ALTER TABLE [dbo].[Aluno] CHECK CONSTRAINT [FK_Aluno_Usuario]
GO
ALTER TABLE [dbo].[Matricula]  WITH CHECK ADD  CONSTRAINT [FK_Matricula_Aluno] FOREIGN KEY([AlunoId])
REFERENCES [dbo].[Aluno] ([AlunoId])
GO
ALTER TABLE [dbo].[Matricula] CHECK CONSTRAINT [FK_Matricula_Aluno]
GO
ALTER TABLE [dbo].[Matricula]  WITH CHECK ADD  CONSTRAINT [FK_Matricula_Plano] FOREIGN KEY([PlanoId])
REFERENCES [dbo].[Plano] ([PlanoId])
GO
ALTER TABLE [dbo].[Matricula] CHECK CONSTRAINT [FK_Matricula_Plano]
GO
ALTER TABLE [dbo].[Pagamento]  WITH CHECK ADD  CONSTRAINT [FK_Pagamento_Matricula] FOREIGN KEY([MatriculaId])
REFERENCES [dbo].[Matricula] ([MatriculaId])
GO
ALTER TABLE [dbo].[Pagamento] CHECK CONSTRAINT [FK_Pagamento_Matricula]
GO
ALTER TABLE [dbo].[Presenca]  WITH CHECK ADD  CONSTRAINT [FK_Presenca_Aluno] FOREIGN KEY([AlunoId])
REFERENCES [dbo].[Aluno] ([AlunoId])
GO
ALTER TABLE [dbo].[Presenca] CHECK CONSTRAINT [FK_Presenca_Aluno]
GO
ALTER TABLE [dbo].[Professor]  WITH CHECK ADD  CONSTRAINT [FK_Professor_Usuario] FOREIGN KEY([UsuarioId])
REFERENCES [dbo].[Usuario] ([UsuarioId])
GO
ALTER TABLE [dbo].[Professor] CHECK CONSTRAINT [FK_Professor_Usuario]
GO
ALTER TABLE [dbo].[Treino]  WITH CHECK ADD  CONSTRAINT [FK_Treino_Aluno] FOREIGN KEY([AlunoId])
REFERENCES [dbo].[Aluno] ([AlunoId])
GO
ALTER TABLE [dbo].[Treino] CHECK CONSTRAINT [FK_Treino_Aluno]
GO
ALTER TABLE [dbo].[Treino]  WITH CHECK ADD  CONSTRAINT [FK_Treino_Professor] FOREIGN KEY([ProfessorId])
REFERENCES [dbo].[Professor] ([ProfessorId])
GO
ALTER TABLE [dbo].[Treino] CHECK CONSTRAINT [FK_Treino_Professor]
GO
/****** Objeto:  StoredProcedure [dbo].[sp_CadastrarAluno]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   PROCEDURE [dbo].[sp_CadastrarAluno]
    @Nome VARCHAR(100),
    @Email VARCHAR(100),
    @Senha VARCHAR(255),
    @Cpf VARCHAR(14),
    @Telefone VARCHAR(20) = NULL,
    @DataNascimento DATE
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Evita cadastrar e-mail duplicado
        IF EXISTS (
            SELECT 1
            FROM dbo.Usuario
            WHERE Email = @Email
        )
        BEGIN
            THROW 50001, 'Ja existe um usuario cadastrado com este e-mail.', 1;
        END;

        -- Evita cadastrar CPF duplicado
        IF EXISTS (
            SELECT 1
            FROM dbo.Aluno
            WHERE Cpf = @Cpf
        )
        BEGIN
            THROW 50002, 'Ja existe um aluno cadastrado com este CPF.', 1;
        END;

        -- Cadastro do usuário
        INSERT INTO dbo.Usuario
        (
            Nome,
            Email,
            Senha,
            TipoUsuario,
            Ativo,
            DataCriacao
        )
        VALUES
        (
            @Nome,
            @Email,
            @Senha,
            'Aluno',
            1,
            GETDATE()
        );

        DECLARE @UsuarioId INT;

        SET @UsuarioId = SCOPE_IDENTITY();

        -- Cadastro do aluno
        INSERT INTO dbo.Aluno
        (
            UsuarioId,
            Nome,
            Cpf,
            Telefone,
            DataNascimento,
            DataCadastro,
            Ativo
        )
        VALUES
        (
            @UsuarioId,
            @Nome,
            @Cpf,
            @Telefone,
            @DataNascimento,
            CAST(GETDATE() AS DATE),
            1
        );

        COMMIT TRANSACTION;

        SELECT
            @UsuarioId AS UsuarioId,
            SCOPE_IDENTITY() AS AlunoId,
            'Aluno cadastrado com sucesso.' AS Mensagem;

    END TRY
    BEGIN CATCH

        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;

    END CATCH;
END;
GO
/****** Objeto:  StoredProcedure [dbo].[sp_CriarMatricula]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   PROCEDURE [dbo].[sp_CriarMatricula]
    @AlunoId INT,
    @PlanoId INT,
    @DataInicio DATE
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Verifica se o aluno existe e está ativo
        IF NOT EXISTS (
            SELECT 1
            FROM dbo.Aluno
            WHERE AlunoId = @AlunoId
              AND Ativo = 1
        )
        BEGIN
            THROW 50003, 'Aluno inexistente ou inativo.', 1;
        END;

        -- Verifica se o plano existe e está ativo
        IF NOT EXISTS (
            SELECT 1
            FROM dbo.Plano
            WHERE PlanoId = @PlanoId
              AND Ativo = 1
        )
        BEGIN
            THROW 50004, 'Plano inexistente ou inativo.', 1;
        END;

        -- Impede mais de uma matrícula ativa por aluno
        IF EXISTS (
            SELECT 1
            FROM dbo.Matricula
            WHERE AlunoId = @AlunoId
              AND Status = 'Ativa'
        )
        BEGIN
            THROW 50005, 'O aluno ja possui uma matricula ativa.', 1;
        END;

        INSERT INTO dbo.Matricula
        (
            AlunoId,
            PlanoId,
            DataInicio,
            DataFim,
            Status
        )
        VALUES
        (
            @AlunoId,
            @PlanoId,
            @DataInicio,
            NULL,
            'Ativa'
        );

        DECLARE @MatriculaId INT = SCOPE_IDENTITY();

        COMMIT TRANSACTION;

        SELECT
            @MatriculaId AS MatriculaId,
            'Matricula criada com sucesso.' AS Mensagem;

    END TRY
    BEGIN CATCH

        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;

    END CATCH;
END;
GO
/****** Objeto:  StoredProcedure [dbo].[sp_CriarTreino]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   PROCEDURE [dbo].[sp_CriarTreino]
    @AlunoId INT,
    @ProfessorId INT,
    @Descricao VARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Verifica se o aluno existe e está ativo
        IF NOT EXISTS (
            SELECT 1
            FROM dbo.Aluno
            WHERE AlunoId = @AlunoId
              AND Ativo = 1
        )
        BEGIN
            THROW 50011, 'Aluno inexistente ou inativo.', 1;
        END;

        -- Verifica se o professor existe e está ativo
        IF NOT EXISTS (
            SELECT 1
            FROM dbo.Professor
            WHERE ProfessorId = @ProfessorId
              AND Ativo = 1
        )
        BEGIN
            THROW 50012, 'Professor inexistente ou inativo.', 1;
        END;

        -- Verifica se a descrição foi informada
        IF @Descricao IS NULL OR LTRIM(RTRIM(@Descricao)) = ''
        BEGIN
            THROW 50013, 'A descricao do treino deve ser informada.', 1;
        END;

        INSERT INTO dbo.Treino
        (
            AlunoId,
            ProfessorId,
            Descricao,
            DataCriacao,
            Ativo
        )
        VALUES
        (
            @AlunoId,
            @ProfessorId,
            @Descricao,
            GETDATE(),
            1
        );

        DECLARE @TreinoId INT = SCOPE_IDENTITY();

        COMMIT TRANSACTION;

        SELECT
            @TreinoId AS TreinoId,
            'Treino criado com sucesso.' AS Mensagem;

    END TRY
    BEGIN CATCH

        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;

    END CATCH;
END;
GO
/****** Objeto:  StoredProcedure [dbo].[sp_QuitarPagamento]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   PROCEDURE [dbo].[sp_QuitarPagamento]
    @PagamentoId INT,
    @MetodoPagamento VARCHAR(20),
    @DataPagamento DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Verifica se o pagamento existe
        IF NOT EXISTS (
            SELECT 1
            FROM dbo.Pagamento
            WHERE PagamentoId = @PagamentoId
        )
        BEGIN
            THROW 50014, 'Pagamento inexistente.', 1;
        END;

        -- Impede quitar pagamento já pago
        IF EXISTS (
            SELECT 1
            FROM dbo.Pagamento
            WHERE PagamentoId = @PagamentoId
              AND Status = 'Pago'
        )
        BEGIN
            THROW 50015, 'Este pagamento ja esta quitado.', 1;
        END;

        -- Valida o método de pagamento
        IF @MetodoPagamento NOT IN ('Pix', 'Cartão', 'Dinheiro')
        BEGIN
            THROW 50016, 'Metodo de pagamento invalido.', 1;
        END;

        -- Usa a data atual se não for informada
        IF @DataPagamento IS NULL
            SET @DataPagamento = CAST(GETDATE() AS DATE);

        UPDATE dbo.Pagamento
        SET
            Status = 'Pago',
            DataPagamento = @DataPagamento,
            MetodoPagamento = @MetodoPagamento
        WHERE PagamentoId = @PagamentoId;

        COMMIT TRANSACTION;

        SELECT
            @PagamentoId AS PagamentoId,
            'Pagamento quitado com sucesso.' AS Mensagem;

    END TRY
    BEGIN CATCH

        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;

    END CATCH;
END;
GO
/****** Objeto:  StoredProcedure [dbo].[sp_RegistrarPagamento]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   PROCEDURE [dbo].[sp_RegistrarPagamento]
    @MatriculaId INT,
    @Valor DECIMAL(10,2),
    @MesReferencia VARCHAR(7)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Verifica se a matrícula existe
        IF NOT EXISTS (
            SELECT 1
            FROM dbo.Matricula
            WHERE MatriculaId = @MatriculaId
        )
        BEGIN
            THROW 50006, 'Matricula inexistente.', 1;
        END;

        -- Valor precisa ser positivo
        IF @Valor <= 0
        BEGIN
            THROW 50007, 'O valor do pagamento deve ser maior que zero.', 1;
        END;

        -- Impede cobrança duplicada no mesmo mês
        IF EXISTS (
            SELECT 1
            FROM dbo.Pagamento
            WHERE MatriculaId = @MatriculaId
              AND MesReferencia = @MesReferencia
        )
        BEGIN
            THROW 50008, 'Ja existe pagamento para esta matricula neste mes de referencia.', 1;
        END;

        INSERT INTO dbo.Pagamento
        (
            MatriculaId,
            Valor,
            DataPagamento,
            MesReferencia,
            Status,
            MetodoPagamento
        )
        VALUES
        (
            @MatriculaId,
            @Valor,
            NULL,
            @MesReferencia,
            'Pendente',
            NULL
        );

        DECLARE @PagamentoId INT = SCOPE_IDENTITY();

        COMMIT TRANSACTION;

        SELECT
            @PagamentoId AS PagamentoId,
            'Pagamento pendente criado com sucesso.' AS Mensagem;

    END TRY
    BEGIN CATCH

        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;

    END CATCH;
END;
GO
/****** Objeto:  StoredProcedure [dbo].[sp_RegistrarPresenca]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   PROCEDURE [dbo].[sp_RegistrarPresenca]
    @AlunoId INT,
    @Data DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Verifica se o aluno existe e está ativo
        IF NOT EXISTS (
            SELECT 1
            FROM dbo.Aluno
            WHERE AlunoId = @AlunoId
              AND Ativo = 1
        )
        BEGIN
            THROW 50009, 'Aluno inexistente ou inativo.', 1;
        END;

        -- Se a data não for informada, usa a data atual
        IF @Data IS NULL
            SET @Data = CAST(GETDATE() AS DATE);

        -- Impede presença duplicada no mesmo dia
        IF EXISTS (
            SELECT 1
            FROM dbo.Presenca
            WHERE AlunoId = @AlunoId
              AND Data = @Data
        )
        BEGIN
            THROW 50010, 'Ja existe registro de presenca para este aluno nesta data.', 1;
        END;

        INSERT INTO dbo.Presenca
        (
            AlunoId,
            Data,
            Status
        )
        VALUES
        (
            @AlunoId,
            @Data,
            'Presente'
        );

        DECLARE @PresencaId INT = SCOPE_IDENTITY();

        COMMIT TRANSACTION;

        SELECT
            @PresencaId AS PresencaId,
            'Presenca registrada com sucesso.' AS Mensagem;

    END TRY
    BEGIN CATCH

        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;

    END CATCH;
END;
GO
/****** Objeto:  Trigger [dbo].[trg_Matricula_PreencherDataFim]    Data do Script: 18/10/2026 14:25:10 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   TRIGGER [dbo].[trg_Matricula_PreencherDataFim]
ON [dbo].[Matricula]
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE M
    SET M.DataFim = CAST(GETDATE() AS DATE)
    FROM dbo.Matricula M
    INNER JOIN inserted I
        ON I.MatriculaId = M.MatriculaId
    INNER JOIN deleted D
        ON D.MatriculaId = I.MatriculaId
    WHERE I.Status IN ('Cancelada', 'Expirada')
      AND D.Status = 'Ativa'
      AND I.DataFim IS NULL;
END;
GO
ALTER TABLE [dbo].[Matricula] ENABLE TRIGGER [trg_Matricula_PreencherDataFim]
GO
/****** Objeto:  Trigger [dbo].[trg_Treino_UnicoAtivo]    Data do Script: 18/10/2026 14:25:11 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   TRIGGER [dbo].[trg_Treino_UnicoAtivo]
ON [dbo].[Treino]
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    ;WITH TreinoVigente AS
    (
        SELECT
            AlunoId,
            MAX(TreinoId) AS TreinoId
        FROM inserted
        WHERE Ativo = 1
        GROUP BY AlunoId
    )
    UPDATE T
    SET T.Ativo = 0
    FROM dbo.Treino T
    INNER JOIN TreinoVigente V
        ON V.AlunoId = T.AlunoId
    WHERE T.Ativo = 1
      AND T.TreinoId <> V.TreinoId;
END;
GO
ALTER TABLE [dbo].[Treino] ENABLE TRIGGER [trg_Treino_UnicoAtivo]
GO


-- =====================================================================
-- DADOS INICIAIS DE TESTE / DEMONSTRACAO (SEED DATA)
-- =====================================================================
USE [FitControl_PIM4];
GO

SET IDENTITY_INSERT [dbo].[Usuario] ON;
INSERT [dbo].[Usuario] ([UsuarioId], [Nome], [Email], [Senha], [TipoUsuario], [Ativo], [DataCriacao]) 
VALUES 
(1, N'Gustavo', N'gustavo@email.com', N'123456', N'Aluno', 1, GETDATE()),
(2, N'Carlos', N'carlos@email.com', N'123456', N'Professor', 1, GETDATE()),
(3, N'Administrador', N'admin@email.com', N'123456', N'Admin', 1, GETDATE());
SET IDENTITY_INSERT [dbo].[Usuario] OFF;
GO

SET IDENTITY_INSERT [dbo].[Aluno] ON;
INSERT [dbo].[Aluno] ([AlunoId], [UsuarioId], [Nome], [Cpf], [Telefone], [DataNascimento], [DataCadastro], [Ativo]) 
VALUES 
(1, 1, N'Gustavo Silva', N'123.456.789-00', N'11999999999', CAST(N'2005-01-01' AS Date), CAST(N'2026-04-21' AS Date), 1);
SET IDENTITY_INSERT [dbo].[Aluno] OFF;
GO

SET IDENTITY_INSERT [dbo].[Professor] ON;
INSERT [dbo].[Professor] ([ProfessorId], [UsuarioId], [Nome], [Especialidade], [Telefone], [Ativo]) 
VALUES 
(1, 2, N'Carlos Personal', N'Musculacao e Hipertrofia', N'11988888888', 1);
SET IDENTITY_INSERT [dbo].[Professor] OFF;
GO

SET IDENTITY_INSERT [dbo].[Plano] ON;
INSERT [dbo].[Plano] ([PlanoId], [Nome], [DuracaoMeses], [Valor], [Ativo]) 
VALUES 
(1, N'Mensal', 1, CAST(120.00 AS Decimal(10, 2)), 1),
(2, N'Trimestral', 3, CAST(300.00 AS Decimal(10, 2)), 1),
(3, N'Anual', 12, CAST(1000.00 AS Decimal(10, 2)), 1);
SET IDENTITY_INSERT [dbo].[Plano] OFF;
GO

SET IDENTITY_INSERT [dbo].[Matricula] ON;
INSERT [dbo].[Matricula] ([MatriculaId], [AlunoId], [PlanoId], [DataInicio], [DataFim], [Status]) 
VALUES 
(1, 1, 1, CAST(N'2026-04-21' AS Date), NULL, N'Ativa');
SET IDENTITY_INSERT [dbo].[Matricula] OFF;
GO

SET IDENTITY_INSERT [dbo].[Pagamento] ON;
INSERT [dbo].[Pagamento] ([PagamentoId], [MatriculaId], [Valor], [DataPagamento], [MesReferencia], [Status], [MetodoPagamento]) 
VALUES 
(1, 1, CAST(120.00 AS Decimal(10, 2)), CAST(N'2026-04-21' AS Date), N'2026-04', N'Pago', N'Pix');
SET IDENTITY_INSERT [dbo].[Pagamento] OFF;
GO

SET IDENTITY_INSERT [dbo].[Presenca] ON;
INSERT [dbo].[Presenca] ([PresencaId], [AlunoId], [Data], [Status]) 
VALUES 
(1, 1, CAST(N'2026-04-21' AS Date), N'Presente');
SET IDENTITY_INSERT [dbo].[Presenca] OFF;
GO

SET IDENTITY_INSERT [dbo].[Treino] ON;
INSERT [dbo].[Treino] ([TreinoId], [AlunoId], [ProfessorId], [Descricao], [DataCriacao], [Ativo]) 
VALUES 
(1, 1, 1, N'Treino A - Peito e Triceps:
- Supino Reto: 4x10
- Supino Inclinado com Halteres: 3x12
- Triceps Corda: 4x12
- Triceps Testa: 3x10', GETDATE(), 1);
SET IDENTITY_INSERT [dbo].[Treino] OFF;
GO