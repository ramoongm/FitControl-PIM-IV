using FitControl_API.Models;

namespace FitControl_API.Services;

public interface IProfessorService
{
    Task<IEnumerable<Professor>> ObterProfessoresAsync();
    Task<Professor?> ObterPorIdAsync(int id);
    Task CadastrarAsync(Professor professor);
}
