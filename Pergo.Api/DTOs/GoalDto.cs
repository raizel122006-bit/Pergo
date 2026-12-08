
using System.ComponentModel.DataAnnotations;

namespace Pergo.Api.DTOs;

public class CreateGoalDto
{
    [Required]
    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public DateTime? TargetDate { get; set; }
}

public class UpdateGoalDto
{
    [Required]
    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public DateTime? TargetDate { get; set; }

    public bool IsCompleted { get; set; }
}

public class GoalResponseDto
{
    public int Id { get; set; }

    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }

    public DateTime? TargetDate { get; set; }

    public bool IsCompleted { get; set; }
}
