using Pergo.Api.DTOs;

namespace Pergo.Api.Services;

public interface IGroqService
{
    Task<string> GenerateResponseAsync(string prompt);

    Task<AiPlanResponseDto> GeneratePlanAsync(string goal, DateTime? targetDate);
}