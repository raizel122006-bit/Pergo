using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pergo.Api.Services;
using Pergo.Api.DTOs;
using System.Security.Claims;

namespace Pergo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly ITaskService _taskService;

    public TasksController(ITaskService taskService)
    {
        _taskService = taskService;
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateTaskDto dto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (userId == null) return Unauthorized();

        try
        {
            var result = await _taskService.CreateAsync(dto, userId);
            return Ok(result);
        }
        catch (KeyNotFoundException)
        {
            return NotFound("Goal not found.");
        }
    }

    [HttpGet("goal/{goalId:int}")]
    public async Task<IActionResult> GetAll(int goalId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (userId == null) return Unauthorized();

        var tasks = await _taskService.GetAllAsync(goalId, userId);
        return Ok(tasks);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (userId == null) return Unauthorized();

        var task = await _taskService.GetByIdAsync(id, userId);

        if (task == null) return NotFound();

        return Ok(task);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, UpdateTaskDto dto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (userId == null) return Unauthorized();

        var result = await _taskService.UpdateAsync(id, dto, userId);

        if (result == null) return NotFound();

        return Ok(result);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (userId == null) return Unauthorized();

        var deleted = await _taskService.DeleteAsync(id, userId);

        if (!deleted) return NotFound();

        return NoContent();
    }
}