using Microsoft.AspNetCore.Mvc;
using FitControl_API.DTOs;
using FitControl_API.Models;
using FitControl_API.Services;

namespace FitControl_API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PagamentosController : ControllerBase
{
    private readonly IPagamentoService _pagamentoService;

    public PagamentosController(IPagamentoService pagamentoService)
    {
        _pagamentoService = pagamentoService;
    }

    [HttpGet]
    public async Task<IActionResult> GetPagamentos()
    {
        var pagamentos = await _pagamentoService.ObterPagamentosAsync();
        return Ok(pagamentos);
    }

    [HttpGet("aluno/{alunoId}")]
    public async Task<IActionResult> GetPagamentosPorAluno(int alunoId)
    {
        var pagamentos = await _pagamentoService.ObterPorAlunoIdAsync(alunoId);
        return Ok(pagamentos);
    }

    [HttpPost]
    public async Task<IActionResult> PostPagamento([FromBody] Pagamento pagamento)
    {
        try
        {
            await _pagamentoService.RegistrarPagamentoAsync(pagamento);
            return CreatedAtAction(nameof(GetPagamentos), new { id = pagamento.PagamentoId }, pagamento);
        }
        catch (Exception ex)
        {
            return BadRequest(new { erro = ex.Message });
        }
    }

    [HttpPut("{id}/quitar")]
    public async Task<IActionResult> QuitarPagamento(int id, [FromBody] QuitarPagamentoDto dto)
    {
        try
        {
            await _pagamentoService.QuitarPagamentoAsync(id, dto.MetodoPagamento);
            return Ok(new { mensagem = "Pagamento quitado com sucesso." });
        }
        catch (Exception ex)
        {
            return BadRequest(new { erro = ex.Message });
        }
    }
}
