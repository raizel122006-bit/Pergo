using Microsoft.EntityFrameworkCore;
using Pergo.Api.Data;
using Pergo.Api.DTOs;
using Pergo.Api.Models;

namespace Pergo.Api.Services;

public class TaskService : ITaskService
{
    private readonly AppDbContext _context;

    public TaskService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<TaskResponseDto> CreateAsync(CreateTaskDto dto, string userId)
    {
        var goal = await _context.Goals
            .FirstOrDefaultAsync(g => g.Id == dto.GoalId && g.UserId == userId);

        if (goal == null)
            throw new KeyNotFoundException("Goal not found.");

        var task = new Pergo.Api.Models.Task
        {
            Title = dto.Title,
            Description = dto.Description,
            DueDate = dto.DueDate.HasValue
                ? DateTime.SpecifyKind(dto.DueDate.Value, DateTimeKind.Utc)
                : null,
            GoalId = dto.GoalId
        };

        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        return MapToDto(task);
    }

    public async Task<List<TaskResponseDto>> GetAllAsync(int goalId, string userId)
    {
        return await _context.Tasks
            .Where(t => t.GoalId == goalId && t.Goal.UserId == userId)
            .Select(t => new TaskResponseDto
            {
                Id = t.Id,
                Title = t.Title,
                Description = t.Description,
                IsCompleted = t.IsCompleted,
                CreatedAt = t.CreatedAt,
                DueDate = t.DueDate,
                GoalId = t.GoalId
            })
            .ToListAsync();
    }

    public async Task<TaskResponseDto?> GetByIdAsync(int id, string userId)
    {
        var task = await _context.Tasks
            .Where(t => t.Id == id && t.Goal.UserId == userId)
            .FirstOrDefaultAsync();

        return task == null ? null : MapToDto(task);
    }

    public async Task<TaskResponseDto?> UpdateAsync(int id, UpdateTaskDto dto, string userId)
    {
        var task = await _context.Tasks
            .Where(t => t.Id == id && t.Goal.UserId == userId)
            .FirstOrDefaultAsync();

        if (task == null)
            return null;

        task.Title = dto.Title;
        task.Description = dto.Description;
        task.DueDate = dto.DueDate.HasValue
            ? DateTime.SpecifyKind(dto.DueDate.Value, DateTimeKind.Utc)
            : null;
        task.IsCompleted = dto.IsCompleted;

        await _context.SaveChangesAsync();

        return MapToDto(task);
    }

    public async Task<bool> DeleteAsync(int id, string userId)
    {
        var task = await _context.Tasks
            .Where(t => t.Id == id && t.Goal.UserId == userId)
            .FirstOrDefaultAsync();

        if (task == null)
            return false;

        _context.Tasks.Remove(task);
        await _context.SaveChangesAsync();

        return true;
    }

    private static TaskResponseDto MapToDto(Pergo.Api.Models.Task task)
    {
        return new TaskResponseDto
        {
            Id = task.Id,
            Title = task.Title,
            Description = task.Description,
            IsCompleted = task.IsCompleted,
            CreatedAt = task.CreatedAt,
            DueDate = task.DueDate,
            GoalId = task.GoalId
        };
    }
}