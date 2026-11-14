using Microsoft.AspNetCore.Mvc;
using FitControl_API.Models;
using FitControl_API.Services;

namespace FitControl_API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MatriculasController : ControllerBase
{
    private readonly IMatriculaService _matriculaService;

    public MatriculasController(IMatriculaService matriculaService)
    {
        _matriculaService = matriculaService;
    }

    [HttpGet]
    public async Task<IActionResult> GetMatriculas()
    {
        var matriculas = await _matriculaService.ObterMatriculasAsync();
        return Ok(matriculas);
    }

    [HttpGet("aluno/{alunoId}")]
    public async Task<IActionResult> GetMatriculaPorAluno(int alunoId)
    {
        var matricula = await _matriculaService.ObterMatriculaAtivaPorAlunoIdAsync(alunoId);
        if (matricula == null)
            return NotFound(new { mensagem = "Nenhuma matrícula ativa encontrada para este aluno." });

        return Ok(matricula);
    }

    [HttpPost]
    public async Task<IActionResult> PostMatricula([FromBody] Matricula matricula)
    {
        try
        {
            await _matriculaService.MatricularAlunoAsync(matricula);
            return CreatedAtAction(nameof(GetMatriculas), new { id = matricula.MatriculaId }, matricula);
        }
        catch (Exception ex)
        {
            return BadRequest(new { erro = ex.Message });
        }
    }
}
