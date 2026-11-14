using FitControl_API.Models;

namespace FitControl_API.Repositories;

public interface IProfessorRepository
{
    Task<IEnumerable<Professor>> ObterTodosAsync();
    Task<Professor?> ObterPorIdAsync(int id);
    Task<Professor?> ObterPorUsuarioIdAsync(int usuarioId);
    Task CadastrarAsync(Professor professor);
    Task AtualizarAsync(Professor professor);
}
