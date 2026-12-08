const API_URL = 'http://localhost:5041/api/ai';

export async function generatePlan(planData) {
    const response = await fetch(`${API_URL}/generate-plan`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(planData)
    });

    if (!response.ok) {
        throw new Error('Failed to generate task plan.');
    }

    return response.json();
}