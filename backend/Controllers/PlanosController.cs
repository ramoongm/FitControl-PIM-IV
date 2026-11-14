using Microsoft.AspNetCore.Mvc;
using FitControl_API.Models;
using FitControl_API.Services;

namespace FitControl_API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PlanosController : ControllerBase
{
    private readonly IPlanoService _planoService;

    public PlanosController(IPlanoService planoService)
    {
        _planoService = planoService;
    }

    [HttpGet]
    public async Task<IActionResult> GetPlanos()
    {
        var planos = await _planoService.ObterPlanosAsync();
        return Ok(planos);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetPlanoPorId(int id)
    {
        var plano = await _planoService.ObterPorIdAsync(id);
        if (plano == null)
            return NotFound(new { mensagem = "Plano não encontrado." });

        return Ok(plano);
    }

    [HttpPost]
    public async Task<IActionResult> PostPlano([FromBody] Plano plano)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        try
        {
            await _planoService.CadastrarPlanoAsync(plano);
            return CreatedAtAction(nameof(GetPlanoPorId), new { id = plano.PlanoId }, plano);
        }
        catch (Exception ex)
        {
            return BadRequest(new { erro = ex.Message });
        }
    }
}
