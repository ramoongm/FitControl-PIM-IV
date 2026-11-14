
export interface Exercicio {
  nome: string;
  series?: number | string;
  repeticoes?: number | string;
  observacao?: string;
}

export interface FichaTreino {
  nome?: string;
  foco?: string;
  duracao?: string;
  exercicios?: Exercicio[];
  observacoes?: string;
}

export interface ResultadoFicha {
  ficha: FichaTreino | null;
  texto: string;
}

export function interpretarFicha(
  descricao: string
): ResultadoFicha {
  if (!descricao?.trim()) {
    return {
      ficha: null,
      texto: "",
    };
  }

  try {
    const dados: unknown = JSON.parse(descricao);

    if (
      typeof dados !== "object" ||
      dados === null ||
      Array.isArray(dados)
    ) {
      return {
        ficha: null,
        texto: descricao,
      };
    }

    const objeto = dados as Record<string, unknown>;

    if (!Array.isArray(objeto.exercicios)) {
      return {
        ficha: null,
        texto: descricao,
      };
    }

    const exercicios: Exercicio[] = objeto.exercicios
      .filter(
        (item): item is Record<string, unknown> =>
          typeof item === "object" &&
          item !== null &&
          !Array.isArray(item)
      )
      .map((item) => ({
        nome:
          typeof item.nome === "string"
            ? item.nome
            : "Exercício sem nome",

        series:
          typeof item.series === "number" ||
          typeof item.series === "string"
            ? item.series
            : undefined,

        repeticoes:
          typeof item.repeticoes === "number" ||
          typeof item.repeticoes === "string"
            ? item.repeticoes
            : undefined,

        observacao:
          typeof item.observacao === "string"
            ? item.observacao
            : undefined,
      }));

    const ficha: FichaTreino = {
      nome:
        typeof objeto.nome === "string"
          ? objeto.nome
          : undefined,

      foco:
        typeof objeto.foco === "string"
          ? objeto.foco
          : undefined,

      duracao:
        typeof objeto.duracao === "string"
          ? objeto.duracao
          : undefined,

      exercicios,

      observacoes:
        typeof objeto.observacoes === "string"
          ? objeto.observacoes
          : undefined,
    };

    return {
      ficha,
      texto: "",
    };
  } catch {
    return {
      ficha: null,
      texto: descricao,
    };
  }
}
