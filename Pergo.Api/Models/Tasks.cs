using System.ComponentModel.DataAnnotations;

namespace Pergo.Api.Models;

public class Task
{
    public int Id { get; set; }

    [Required]
    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public bool IsCompleted { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? DueDate { get; set; }

    public int GoalId { get; set; }

    public Goal Goal { get; set; } = null!;
}