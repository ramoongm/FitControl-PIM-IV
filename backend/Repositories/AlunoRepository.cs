using Microsoft.EntityFrameworkCore;
using FitControl_API.Models;
using FitControl_API.Data;

namespace FitControl_API.Repositories;

public class AlunoRepository : IAlunoRepository
{
    private readonly FitControlContext _context;

    public AlunoRepository(FitControlContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Aluno>> ObterTodosAsync()
    {
        return await _context.Alunos.Include(a => a.Usuario).ToListAsync();
    }

    public async Task<Aluno?> ObterPorIdAsync(int id)
    {
        return await _context.Alunos.Include(a => a.Usuario)
                                    .FirstOrDefaultAsync(a => a.AlunoId == id);
    }

    public async Task<Aluno?> ObterPorUsuarioIdAsync(int usuarioId)
    {
        return await _context.Alunos.Include(a => a.Usuario)
                                    .FirstOrDefaultAsync(a => a.UsuarioId == usuarioId);
    }

    public async Task CadastrarAsync(Aluno aluno)
    {
        _context.Alunos.Add(aluno);
        await _context.SaveChangesAsync();
    }

    public async Task AtualizarAsync(Aluno aluno)
    {
        _context.Alunos.Update(aluno);
        await _context.SaveChangesAsync();
    }

    public async Task ExcluirAsync(int id)
    {
        var aluno = await _context.Alunos.FindAsync(id);
        if (aluno != null)
        {
            _context.Alunos.Remove(aluno);
            await _context.SaveChangesAsync();
        }
    }
}
