using Pergo.Api.DTOs;

namespace Pergo.Api.Services;

public interface ITaskService
{
    Task<TaskResponseDto> CreateAsync(CreateTaskDto dto, string userId);

    Task<List<TaskResponseDto>> GetAllAsync(int goalId, string userId);

    Task<TaskResponseDto?> GetByIdAsync(int id, string userId);

    Task<TaskResponseDto?> UpdateAsync(int id, UpdateTaskDto dto, string userId);

    Task<bool> DeleteAsync(int id, string userId);
}