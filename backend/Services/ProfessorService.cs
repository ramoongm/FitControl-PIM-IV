using FitControl_API.Models;
using FitControl_API.Repositories;

namespace FitControl_API.Services;

public class ProfessorService : IProfessorService
{
    private readonly IProfessorRepository _professorRepository;

    public ProfessorService(IProfessorRepository professorRepository)
    {
        _professorRepository = professorRepository;
    }

    public async Task<IEnumerable<Professor>> ObterProfessoresAsync()
    {
        return await _professorRepository.ObterTodosAsync();
    }

    public async Task<Professor?> ObterPorIdAsync(int id)
    {
        return await _professorRepository.ObterPorIdAsync(id);
    }

    public async Task CadastrarAsync(Professor professor)
    {
        await _professorRepository.CadastrarAsync(professor);
    }
}
