using FitControl_API.Models;

namespace FitControl_API.Services;

public interface IPlanoService
{
    Task<IEnumerable<Plano>> ObterPlanosAsync();
    Task<Plano?> ObterPorIdAsync(int id);
    Task CadastrarPlanoAsync(Plano plano);
    Task AtualizarPlanoAsync(Plano plano);
}
