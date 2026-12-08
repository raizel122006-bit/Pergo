
const API_URL = 'http://localhost:5041/api/tasks';

function getHeaders() {
    return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`
    };
}

export async function getTasks(goalId) {
    const response = await fetch(`${API_URL}/goal/${goalId}`, {
        headers: getHeaders()
    });

    if (!response.ok) {
        throw new Error('Failed to fetch tasks.');
    }

    return response.json();
}

export async function createTask(taskData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(taskData)
    });

    if (!response.ok) {
        throw new Error('Failed to create task.');
    }

    return response.json();
}

export async function updateTask(id, taskData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(taskData)
    });

    if (!response.ok) {
        throw new Error('Failed to update task.');
    }

    return response.json();
}

export async function deleteTask(id) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
    });

    if (!response.ok) {
        throw new Error('Failed to delete task.');
    }
}
