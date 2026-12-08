using System.Net.Http.Headers;
using System.Runtime.CompilerServices;
using System.Text;
using System.Text.Json;
using Pergo.Api.DTOs;

namespace Pergo.Api.Services;

public class GroqService : IGroqService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;

    public GroqService(HttpClient httpClient, IConfiguration configuration)
    {
        _httpClient = httpClient;
        _configuration = configuration;
    }

    public  async Task<string> GenerateResponseAsync(string prompt)
    {
        var apiKey = _configuration["Groq:ApiKey"];

        if (string.IsNullOrEmpty(apiKey))
        {
            throw new InvalidOperationException("Groq API key is missing");
        }

         _httpClient.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", apiKey);

        var requestBody = new
        {
            model = "openai/gpt-oss-120b",
            messages = new[]
            {
                new
                {
                    role = "user",
                    content = prompt
                }
            },
            temperature = 0.7,
            max_tokens = 2000
        };

        var json = JsonSerializer.Serialize(requestBody);

        var content = new StringContent(
            json,
            Encoding.UTF8,
            "application/json"
        );

        var response = await _httpClient.PostAsync(
            "https://api.groq.com/openai/v1/chat/completions",
            content
        );

        response.EnsureSuccessStatusCode();

        var responseJson = await response.Content.ReadAsStringAsync();

        using var document = JsonDocument.Parse(responseJson);

        var generatedText = document
            .RootElement
            .GetProperty("choices")[0]
            .GetProperty("message")
            .GetProperty("content")
            .GetString();

        return generatedText ?? string.Empty;
    }

    
    public async Task<AiPlanResponseDto> GeneratePlanAsync(string goal, DateTime? targetDate)
    {
        var apiKey = _configuration["Groq:ApiKey"];

        if (string.IsNullOrEmpty(apiKey))
        {
            throw new InvalidOperationException("Groq API key is missing.");
        }

        _httpClient.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", apiKey);


        
        var prompt = $$"""
            Create a realistic, actionable task plan for this goal:

            Goal: {{goal}}

            Target date: {{(targetDate.HasValue
                ? targetDate.Value.ToString("yyyy-MM-dd")
                : "No target date provided")}}

            Instructions:
            - Break the goal into smaller, achievable tasks.
            - Give every task a clear title and description.
            - Assign realistic due dates within the target date, if provided.
            - If no target date is provided, use reasonable suggested dates.
            - Return only valid JSON.
            - Do not include markdown or explanations outside the JSON.

            Use exactly this JSON structure:
            {
                "tasks": [
                    {
                        "title": "Task title",
                        "description": "Task description",
                        "dueDate": "2026-12-21"
                    }
                ]
            }
            """;

        var requestBody = new
        {
            model = "openai/gpt-oss-120b",
            messages = new[]
            {
                new
                {
                    role = "user",
                    content = prompt
                }
            },
            response_format = new
            {
                type = "json_object"
            },
            temperature = 0.7,
            max_tokens = 3000
        };

        var json = JsonSerializer.Serialize(requestBody);

        var content = new StringContent(
            json,
            Encoding.UTF8,
            "application/json"
        );

        var response = await _httpClient.PostAsync(
            "https://api.groq.com/openai/v1/chat/completions",
            content
        );

        response.EnsureSuccessStatusCode();

        var responseJson = await response.Content.ReadAsStringAsync();

        using var document = JsonDocument.Parse(responseJson);

        var generatedText = document
            .RootElement
            .GetProperty("choices")[0]
            .GetProperty("message")
            .GetProperty("content")
            .GetString();

        var plan = JsonSerializer.Deserialize<AiPlanResponseDto>(
            generatedText!,
            new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            }
        );

        return plan ?? throw new InvalidOperationException(
            "Groq returned an invalid task plan."
        );
    }

}