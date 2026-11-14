using FitControl_API.Models;
using FitControl_API.Repositories;

namespace FitControl_API.Services;

public interface ITreinoService
{
    Task CriarFichaTreinoAsync(Treino treino);
    Task<IEnumerable<Treino>> ObterTreinosAsync();
    Task<IEnumerable<Treino>> ObterPorAlunoIdAsync(int alunoId);
    Task<Treino?> ObterTreinoAtivoPorAlunoIdAsync(int alunoId);
}

public class TreinoService : ITreinoService
{
    private readonly ITreinoRepository _treinoRepository;
    private readonly IMatriculaService _matriculaService;

    public TreinoService(ITreinoRepository treinoRepository, IMatriculaService matriculaService)
    {
        _treinoRepository = treinoRepository;
        _matriculaService = matriculaService;
    }

    public async Task CriarFichaTreinoAsync(Treino treino)
    {
        bool possuiMatricula = await _matriculaService.AlunoPossuiMatriculaAtivaAsync(treino.AlunoId);
        if (!possuiMatricula)
        {
            throw new Exception("Não é possível criar ficha: Aluno não possui matrícula ativa.");
        }

        // Regra alinhada com Gustavo: apenas 1 treino ativo por aluno por vez.
        // Inativa treinos anteriores antes de registrar o novo.
        var treinosExistentes = await _treinoRepository.ObterPorAlunoIdAsync(treino.AlunoId);
        foreach (var t in treinosExistentes)
        {
            if (t.Ativo)
            {
                t.Ativo = false;
                await _treinoRepository.AtualizarAsync(t);
            }
        }

        treino.DataCriacao = DateTime.Now;
        treino.Ativo = true;

        await _treinoRepository.CadastrarAsync(treino);
    }

    public async Task<IEnumerable<Treino>> ObterTreinosAsync()
    {
        return await _treinoRepository.ObterTodosAsync();
    }

    public async Task<IEnumerable<Treino>> ObterPorAlunoIdAsync(int alunoId)
    {
        return await _treinoRepository.ObterPorAlunoIdAsync(alunoId);
    }

    public async Task<Treino?> ObterTreinoAtivoPorAlunoIdAsync(int alunoId)
    {
        var treinos = await _treinoRepository.ObterPorAlunoIdAsync(alunoId);
        return treinos.FirstOrDefault(t => t.Ativo);
    }
}
