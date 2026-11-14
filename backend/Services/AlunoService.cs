using FitControl_API.Models;
using FitControl_API.Repositories;

namespace FitControl_API.Services;

public interface IAlunoService
{
    Task CadastrarAlunoAsync(Aluno aluno);
    Task<IEnumerable<Aluno>> ObterAlunosAsync();
    Task<Aluno?> ObterPorIdAsync(int id);
    Task<Aluno?> ObterPorUsuarioIdAsync(int usuarioId);
}

public class AlunoService : IAlunoService
{
    private readonly IAlunoRepository _alunoRepository;

    public AlunoService(IAlunoRepository alunoRepository)
    {
        _alunoRepository = alunoRepository;
    }

    public async Task CadastrarAlunoAsync(Aluno aluno)
    {
        aluno.DataCadastro = DateTime.Now.Date;
        aluno.Ativo = true;

        await _alunoRepository.CadastrarAsync(aluno);
    }

    public async Task<IEnumerable<Aluno>> ObterAlunosAsync()
    {
        return await _alunoRepository.ObterTodosAsync();
    }

    public async Task<Aluno?> ObterPorIdAsync(int id)
    {
        return await _alunoRepository.ObterPorIdAsync(id);
    }

    public async Task<Aluno?> ObterPorUsuarioIdAsync(int usuarioId)
    {
        return await _alunoRepository.ObterPorUsuarioIdAsync(usuarioId);
    }
}
