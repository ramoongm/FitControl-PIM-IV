namespace FitControl_API.DTOs;

public class LoginRequestDto
{
    public string Email { get; set; } = string.Empty;
    public string Senha { get; set; } = string.Empty;
}

public class LoginResponseDto
{
    public bool Sucesso { get; set; }
    public string Mensagem { get; set; } = string.Empty;
    public int? UsuarioId { get; set; }
    public string? Nome { get; set; }
    public string? Email { get; set; }
    public string? TipoUsuario { get; set; }
    public int? AlunoId { get; set; }
    public int? ProfessorId { get; set; }
}
