
const API_URL = 'http://localhost:5041/api/goals';

const getToken = () => {
    return localStorage.getItem('token');
};

export const getGoals = async () => {
    const response = await fetch(API_URL, {
        headers: {
            Authorization: `Bearer ${getToken()}`
        }
    });

    if (!response.ok) {
        throw new Error('Failed to fetch goals');
    }

    return await response.json();
};

export const createGoal = async (goalData) => {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify(goalData)
    });

    if (!response.ok) {
        throw new Error('Failed to create goal');
    }

    return await response.json();
};

export const updateGoal = async (id, goalData) => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify(goalData)
    });

    if (!response.ok) {
        throw new Error('Failed to update goal');
    }

    return await response.json();
};

export const deleteGoal = async (id) => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${getToken()}`
        }
    });

    if (!response.ok) {
        throw new Error('Failed to delete goal');
    }
};
