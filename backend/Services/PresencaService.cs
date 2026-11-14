using FitControl_API.Models;
using FitControl_API.Repositories;

namespace FitControl_API.Services;

public interface IPresencaService
{
    Task RegistrarPresencaAsync(Presenca presenca);
    Task<IEnumerable<Presenca>> ObterPresencasAsync();
    Task<IEnumerable<Presenca>> ObterPorAlunoIdAsync(int alunoId);
}

public class PresencaService : IPresencaService
{
    private readonly IPresencaRepository _presencaRepository;
    private readonly IMatriculaService _matriculaService;

    public PresencaService(IPresencaRepository presencaRepository, IMatriculaService matriculaService)
    {
        _presencaRepository = presencaRepository;
        _matriculaService = matriculaService;
    }

    public async Task RegistrarPresencaAsync(Presenca presenca)
    {
        bool possuiMatricula = await _matriculaService.AlunoPossuiMatriculaAtivaAsync(presenca.AlunoId);
        if (!possuiMatricula)
        {
            throw new Exception("Acesso Negado: Aluno não possui matrícula ativa.");
        }

        // Regra alinhada com Gustavo: só pode existir 1 presença por aluno por dia
        var presencas = await _presencaRepository.ObterPorAlunoIdAsync(presenca.AlunoId);
        var dataAlvo = presenca.Data == default ? DateTime.Today : presenca.Data.Date;

        if (presencas.Any(p => p.Data.Date == dataAlvo))
        {
            throw new Exception("Acesso Negado: Aluno já possui presença registrada nesta data.");
        }

        presenca.Data = dataAlvo;
        presenca.Status = string.IsNullOrWhiteSpace(presenca.Status) ? "Presente" : presenca.Status;

        await _presencaRepository.RegistrarAsync(presenca);
    }

    public async Task<IEnumerable<Presenca>> ObterPresencasAsync()
    {
        return await _presencaRepository.ObterTodasAsync();
    }

    public async Task<IEnumerable<Presenca>> ObterPorAlunoIdAsync(int alunoId)
    {
        return await _presencaRepository.ObterPorAlunoIdAsync(alunoId);
    }
}
