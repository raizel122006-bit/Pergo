using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pergo.Api.DTOs;
using Pergo.Api.Services;

namespace Pergo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]

public class AiController : ControllerBase
{
    private readonly IGroqService _groqService;

    public AiController(IGroqService groqService)
    {
        _groqService = groqService;
    }

    [HttpPost("generate")]
    public async Task<IActionResult> Generate (AiPromptDto dto)
    {
        try
        {
            var result = await _groqService.GenerateResponseAsync(dto.Prompt);

            return Ok(new
            {
                response = result
            });
        }
        catch (HttpRequestException)
        {
            return StatusCode(502, "The AI service is currently unavailable");
        }
    }

    [HttpPost("generate-plan")]
    public async Task<IActionResult> GeneratePlan(AiPlanRequestDto dto)
    {
        try
        {
            var plan = await _groqService.GeneratePlanAsync(
                dto.Goal,
                dto.TargetDate
            );

            return Ok(plan);
        }
        catch (HttpRequestException)
        {
            return StatusCode(502, "The AI service is currently unavailable.");
        }
    }
}
