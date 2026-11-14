using Microsoft.AspNetCore.Mvc;
using FitControl_API.Models;
using FitControl_API.Services;

namespace FitControl_API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProfessoresController : ControllerBase
{
    private readonly IProfessorService _professorService;

    public ProfessoresController(IProfessorService professorService)
    {
        _professorService = professorService;
    }

    [HttpGet]
    public async Task<IActionResult> GetProfessores()
    {
        var professores = await _professorService.ObterProfessoresAsync();
        return Ok(professores);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetProfessorPorId(int id)
    {
        var professor = await _professorService.ObterPorIdAsync(id);
        if (professor == null)
            return NotFound(new { mensagem = "Professor não encontrado." });

        return Ok(professor);
    }

    [HttpPost]
    public async Task<IActionResult> PostProfessor([FromBody] Professor professor)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        await _professorService.CadastrarAsync(professor);
        return CreatedAtAction(nameof(GetProfessorPorId), new { id = professor.ProfessorId }, professor);
    }
}
