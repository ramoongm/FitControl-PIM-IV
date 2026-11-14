using FitControl_API.Models;

namespace FitControl_API.Repositories;

public interface IAlunoRepository
{
    Task<IEnumerable<Aluno>> ObterTodosAsync();
    Task<Aluno?> ObterPorIdAsync(int id);
    Task<Aluno?> ObterPorUsuarioIdAsync(int usuarioId);
    Task CadastrarAsync(Aluno aluno);
    Task AtualizarAsync(Aluno aluno);
    Task ExcluirAsync(int id);
}
