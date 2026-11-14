using System.Security.Cryptography;
using System.Text;
using FitControl_API.DTOs;
using FitControl_API.Models;
using FitControl_API.Repositories;

namespace FitControl_API.Services;

public class AuthService : IAuthService
{
    private readonly IUsuarioRepository _usuarioRepository;
    private readonly IAlunoRepository _alunoRepository;
    private readonly IProfessorRepository _professorRepository;

    public AuthService(
        IUsuarioRepository usuarioRepository,
        IAlunoRepository alunoRepository,
        IProfessorRepository professorRepository)
    {
        _usuarioRepository = usuarioRepository;
        _alunoRepository = alunoRepository;
        _professorRepository = professorRepository;
    }

    public async Task<LoginResponseDto> LoginAsync(LoginRequestDto request)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Senha))
        {
            return new LoginResponseDto
            {
                Sucesso = false,
                Mensagem = "E-mail e senha são obrigatórios."
            };
        }

        var usuario = await _usuarioRepository.ObterPorEmailAsync(request.Email.Trim());
        if (usuario == null)
        {
            return new LoginResponseDto
            {
                Sucesso = false,
                Mensagem = "Usuário não encontrado."
            };
        }

        if (!usuario.Ativo)
        {
            return new LoginResponseDto
            {
                Sucesso = false,
                Mensagem = "Usuário inativo no sistema."
            };
        }

        // Suporta tanto a senha já com hash quanto a senha original dos dados de teste (ex: 123456)
        var hashInformado = GerarHashSenha(request.Senha.Trim());
        bool senhaValida = (usuario.Senha == request.Senha.Trim()) || (usuario.Senha == hashInformado);

        if (!senhaValida)
        {
            return new LoginResponseDto
            {
                Sucesso = false,
                Mensagem = "Credenciais inválidas."
            };
        }

        int? alunoId = null;
        int? professorId = null;

        if (usuario.TipoUsuario.Equals("Aluno", StringComparison.OrdinalIgnoreCase))
        {
            var aluno = await _alunoRepository.ObterPorUsuarioIdAsync(usuario.UsuarioId);
            alunoId = aluno?.AlunoId;
        }
        else if (usuario.TipoUsuario.Equals("Professor", StringComparison.OrdinalIgnoreCase))
        {
            var prof = await _professorRepository.ObterPorUsuarioIdAsync(usuario.UsuarioId);
            professorId = prof?.ProfessorId;
        }

        return new LoginResponseDto
        {
            Sucesso = true,
            Mensagem = "Login realizado com sucesso.",
            UsuarioId = usuario.UsuarioId,
            Nome = usuario.Nome,
            Email = usuario.Email,
            TipoUsuario = usuario.TipoUsuario,
            AlunoId = alunoId,
            ProfessorId = professorId
        };
    }

    public string GerarHashSenha(string senha)
    {
        using var sha256 = SHA256.Create();
        var bytes = Encoding.UTF8.GetBytes(senha);
        var hash = sha256.ComputeHash(bytes);
        return Convert.ToHexString(hash).ToLowerInvariant();
    }
}
