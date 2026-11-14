using Microsoft.AspNetCore.Mvc;
using FitControl_API.Models;
using FitControl_API.Services;

namespace FitControl_API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AlunosController : ControllerBase
{
    private readonly IAlunoService _alunoService;

    public AlunosController(IAlunoService alunoService)
    {
        _alunoService = alunoService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAlunos()
    {
        var alunos = await _alunoService.ObterAlunosAsync();
        return Ok(alunos);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetAlunoPorId(int id)
    {
        var aluno = await _alunoService.ObterPorIdAsync(id);
        if (aluno == null)
            return NotFound(new { mensagem = "Aluno não encontrado." });

        return Ok(aluno);
    }

    [HttpPost]
    public async Task<IActionResult> PostAluno([FromBody] Aluno aluno)
    {
        try
        {
            await _alunoService.CadastrarAlunoAsync(aluno);
            return CreatedAtAction(nameof(GetAlunoPorId), new { id = aluno.AlunoId }, aluno);
        }
        catch (Exception ex)
        {
            return BadRequest(new { mensagem = ex.Message });
        }
    }
}
