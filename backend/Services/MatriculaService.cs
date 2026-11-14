using FitControl_API.Models;
using FitControl_API.Repositories;

namespace FitControl_API.Services;

public interface IMatriculaService
{
    Task MatricularAlunoAsync(Matricula matricula);
    Task<IEnumerable<Matricula>> ObterMatriculasAsync();
    Task<IEnumerable<Matricula>> ObterPorAlunoIdAsync(int alunoId);
    Task<Matricula?> ObterMatriculaAtivaPorAlunoIdAsync(int alunoId);
    Task<bool> AlunoPossuiMatriculaAtivaAsync(int alunoId);
}

public class MatriculaService : IMatriculaService
{
    private readonly IMatriculaRepository _matriculaRepository;
    private readonly IAlunoRepository _alunoRepository;

    public MatriculaService(IMatriculaRepository matriculaRepository, IAlunoRepository alunoRepository)
    {
        _matriculaRepository = matriculaRepository;
        _alunoRepository = alunoRepository;
    }

    public async Task MatricularAlunoAsync(Matricula matricula)
    {
        var aluno = await _alunoRepository.ObterPorIdAsync(matricula.AlunoId);
        if (aluno == null)
            throw new Exception("Aluno não encontrado para realizar a matrícula.");

        // Regra alinhada com Gustavo: apenas 1 matrícula ativa por vez.
        // Se já tiver matrícula ativa, inativa a anterior com status Cancelada.
        var matriculasExistentes = await _matriculaRepository.ObterPorAlunoIdAsync(matricula.AlunoId);
        foreach (var m in matriculasExistentes)
        {
            if (m.Status == "Ativa")
            {
                m.Status = "Cancelada";
                m.DataFim = DateTime.Now.Date;
                await _matriculaRepository.AtualizarAsync(m);
            }
        }

        matricula.DataInicio = matricula.DataInicio == default ? DateTime.Now.Date : matricula.DataInicio;
        matricula.Status = "Ativa";

        await _matriculaRepository.CadastrarAsync(matricula);
    }

    public async Task<IEnumerable<Matricula>> ObterMatriculasAsync()
    {
        return await _matriculaRepository.ObterTodasAsync();
    }

    public async Task<IEnumerable<Matricula>> ObterPorAlunoIdAsync(int alunoId)
    {
        return await _matriculaRepository.ObterPorAlunoIdAsync(alunoId);
    }

    public async Task<Matricula?> ObterMatriculaAtivaPorAlunoIdAsync(int alunoId)
    {
        var matriculas = await _matriculaRepository.ObterPorAlunoIdAsync(alunoId);
        return matriculas.FirstOrDefault(m => m.Status == "Ativa");
    }

    public async Task<bool> AlunoPossuiMatriculaAtivaAsync(int alunoId)
    {
        var matriculas = await _matriculaRepository.ObterPorAlunoIdAsync(alunoId);
        return matriculas.Any(m => m.Status == "Ativa");
    }
}
