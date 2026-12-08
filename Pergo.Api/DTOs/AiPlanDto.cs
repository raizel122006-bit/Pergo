using System.ComponentModel.DataAnnotations;

namespace Pergo.Api.DTOs;

public class AiPlanRequestDto
{
    [Required]
    public string Goal { get; set; } = string.Empty;

    public DateTime? TargetDate { get; set; }
}

public class AiPlanResponseDto
{
    public List<GeneratedTaskDto> Tasks { get; set; } = new();
}