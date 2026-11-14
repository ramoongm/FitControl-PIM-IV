using FitControl_API.Models;
using FitControl_API.Repositories;

namespace FitControl_API.Services;

public class PlanoService : IPlanoService
{
    private readonly IPlanoRepository _planoRepository;

    public PlanoService(IPlanoRepository planoRepository)
    {
        _planoRepository = planoRepository;
    }

    public async Task<IEnumerable<Plano>> ObterPlanosAsync()
    {
        return await _planoRepository.ObterTodosAsync();
    }

    public async Task<Plano?> ObterPorIdAsync(int id)
    {
        return await _planoRepository.ObterPorIdAsync(id);
    }

    public async Task CadastrarPlanoAsync(Plano plano)
    {
        if (string.IsNullOrWhiteSpace(plano.Nome))
            throw new Exception("O nome do plano é obrigatório.");

        if (plano.Valor <= 0)
            throw new Exception("O valor do plano deve ser maior que zero.");

        if (plano.DuracaoMeses <= 0)
            throw new Exception("A duração do plano deve ser de pelo menos 1 mês.");

        plano.Ativo = true;
        await _planoRepository.CadastrarAsync(plano);
    }

    public async Task AtualizarPlanoAsync(Plano plano)
    {
        await _planoRepository.AtualizarAsync(plano);
    }
}
