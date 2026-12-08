using System.ComponentModel.DataAnnotations;

namespace Pergo.Api.DTOs;

public class AiPromptDto
{
    [Required]
    public string Prompt { get; set; } = string.Empty;
}