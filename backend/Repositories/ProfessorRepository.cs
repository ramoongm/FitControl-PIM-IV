using Microsoft.EntityFrameworkCore;
using FitControl_API.Data;
using FitControl_API.Models;

namespace FitControl_API.Repositories;

public class ProfessorRepository : IProfessorRepository
{
    private readonly FitControlContext _context;

    public ProfessorRepository(FitControlContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Professor>> ObterTodosAsync()
    {
        return await _context.Professores.Include(p => p.Usuario).ToListAsync();
    }

    public async Task<Professor?> ObterPorIdAsync(int id)
    {
        return await _context.Professores.Include(p => p.Usuario)
                                         .FirstOrDefaultAsync(p => p.ProfessorId == id);
    }

    public async Task<Professor?> ObterPorUsuarioIdAsync(int usuarioId)
    {
        return await _context.Professores.FirstOrDefaultAsync(p => p.UsuarioId == usuarioId);
    }

    public async Task CadastrarAsync(Professor professor)
    {
        _context.Professores.Add(professor);
        await _context.SaveChangesAsync();
    }

    public async Task AtualizarAsync(Professor professor)
    {
        _context.Professores.Update(professor);
        await _context.SaveChangesAsync();
    }
}
