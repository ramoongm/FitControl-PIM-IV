using FitControl_API.Models;
using FitControl_API.Repositories;

namespace FitControl_API.Services;

public interface IPagamentoService
{
    Task RegistrarPagamentoAsync(Pagamento pagamento);
    Task<IEnumerable<Pagamento>> ObterPagamentosAsync();
    Task<IEnumerable<Pagamento>> ObterPorAlunoIdAsync(int alunoId);
    Task QuitarPagamentoAsync(int pagamentoId, string metodoPagamento);
}

public class PagamentoService : IPagamentoService
{
    private readonly IPagamentoRepository _pagamentoRepository;
    private readonly IMatriculaRepository _matriculaRepository;

    public PagamentoService(IPagamentoRepository pagamentoRepository, IMatriculaRepository matriculaRepository)
    {
        _pagamentoRepository = pagamentoRepository;
        _matriculaRepository = matriculaRepository;
    }

    public async Task RegistrarPagamentoAsync(Pagamento pagamento)
    {
        var matricula = await _matriculaRepository.ObterPorIdAsync(pagamento.MatriculaId);
        if (matricula == null)
            throw new Exception("Matrícula não encontrada.");

        if (pagamento.Status == "Pago" && pagamento.DataPagamento == null)
        {
            pagamento.DataPagamento = DateTime.Now.Date;
        }
        else if (string.IsNullOrWhiteSpace(pagamento.Status))
        {
            pagamento.Status = "Pendente";
        }

        await _pagamentoRepository.CadastrarAsync(pagamento);
    }

    public async Task<IEnumerable<Pagamento>> ObterPagamentosAsync()
    {
        return await _pagamentoRepository.ObterTodosAsync();
    }

    public async Task<IEnumerable<Pagamento>> ObterPorAlunoIdAsync(int alunoId)
    {
        var matriculas = await _matriculaRepository.ObterPorAlunoIdAsync(alunoId);
        var todosPagamentos = new List<Pagamento>();

        foreach (var mat in matriculas)
        {
            var pags = await _pagamentoRepository.ObterPorMatriculaIdAsync(mat.MatriculaId);
            todosPagamentos.AddRange(pags);
        }

        return todosPagamentos;
    }

    public async Task QuitarPagamentoAsync(int pagamentoId, string metodoPagamento)
    {
        var pagamento = await _pagamentoRepository.ObterPorIdAsync(pagamentoId);
        if (pagamento == null)
            throw new Exception("Pagamento não encontrado.");

        pagamento.Status = "Pago";
        pagamento.DataPagamento = DateTime.Now.Date;
        if (!string.IsNullOrWhiteSpace(metodoPagamento))
        {
            pagamento.MetodoPagamento = metodoPagamento;
        }

        await _pagamentoRepository.AtualizarAsync(pagamento);
    }
}
