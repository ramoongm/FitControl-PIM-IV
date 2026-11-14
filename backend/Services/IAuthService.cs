using FitControl_API.DTOs;
using FitControl_API.Models;

namespace FitControl_API.Services;

public interface IAuthService
{
    Task<LoginResponseDto> LoginAsync(LoginRequestDto request);
    string GerarHashSenha(string senha);
}
