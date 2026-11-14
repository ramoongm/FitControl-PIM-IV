using FitControl_API.Models;

namespace FitControl_API.Repositories;

public interface IUsuarioRepository
{
    Task<IEnumerable<Usuario>> ObterTodosAsync();
    Task<Usuario?> ObterPorIdAsync(int id);
    Task<Usuario?> ObterPorEmailAsync(string email);
    Task CadastrarAsync(Usuario usuario);
    Task AtualizarAsync(Usuario usuario);
}
