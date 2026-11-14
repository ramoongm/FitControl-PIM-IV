using Microsoft.AspNetCore.Mvc;
using FitControl_API.Models;
using FitControl_API.Services;

namespace FitControl_API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PresencasController : ControllerBase
{
    private readonly IPresencaService _presencaService;

    public PresencasController(IPresencaService presencaService)
    {
        _presencaService = presencaService;
    }

    [HttpGet]
    public async Task<IActionResult> GetPresencas()
    {
        var presencas = await _presencaService.ObterPresencasAsync();
        return Ok(presencas);
    }

    [HttpGet("aluno/{alunoId}")]
    public async Task<IActionResult> GetPresencasPorAluno(int alunoId)
    {
        var presencas = await _presencaService.ObterPorAlunoIdAsync(alunoId);
        return Ok(presencas);
    }

    [HttpPost]
    public async Task<IActionResult> PostPresenca([FromBody] Presenca presenca)
    {
        try
        {
            await _presencaService.RegistrarPresencaAsync(presenca);
            return CreatedAtAction(nameof(GetPresencas), new { id = presenca.PresencaId }, presenca);
        }
        catch (Exception ex)
        {
            return BadRequest(new { erro = ex.Message });
        }
    }
}
