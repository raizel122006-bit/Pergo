
import { useState, useEffect } from 'react';
import {
    getGoals,
    createGoal,
    updateGoal,
    deleteGoal
} from '../services/goalService';
import { Link } from 'react-router';

function Goals() {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingGoalId, setEditingGoalId] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        targetDate: ''
    });

    function resetForm() {
        setEditingGoalId(null);
        setFormData({
            title: '',
            description: '',
            targetDate: ''
        });
    }

    function handleChange(e) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        try {
            if (editingGoalId) {
                const updatedGoal = await updateGoal(editingGoalId, formData);

                setGoals(currentGoals =>
                    currentGoals.map(goal =>
                        goal.id === editingGoalId ? updatedGoal : goal
                    )
                );
            } else {
                const newGoal = await createGoal(formData);
                setGoals(currentGoals => [...currentGoals, newGoal]);
            }

            resetForm();
        } catch (error) {
            setError(error.message);
        }
    }

    function handleEdit(goal) {
        setEditingGoalId(goal.id);

        setFormData({
            title: goal.title,
            description: goal.description,
            targetDate: goal.targetDate
                ? goal.targetDate.split('T')[0]
                : ''
        });

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    async function handleDelete(id) {
        const confirmed = window.confirm(
            'Are you sure you want to delete this goal? Its associated tasks may also be affected.'
        );

        if (!confirmed) return;

        try {
            await deleteGoal(id);

            setGoals(currentGoals =>
                currentGoals.filter(goal => goal.id !== id)
            );

            if (editingGoalId === id) {
                resetForm();
            }

            setError('');
        } catch (error) {
            setError(error.message);
        }
    }

    useEffect(() => {
        async function fetchGoals() {
            try {
                const data = await getGoals();
                setGoals(data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        fetchGoals();
    }, []);

    function formatDate(date) {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    }

    return (
        <main className="goals-page">
            <div className="goals-container">

                <header className="goals-header">
                    <div>
                        <span className="goals-eyebrow">
                            YOUR AMBITIONS, ORGANIZED
                        </span>

                        <h1>
                            My <span>Goals.</span>
                        </h1>

                        <p>
                            Give your ambitions direction. Create goals,
                            set deadlines, and keep track of your progress.
                        </p>
                    </div>

                    <div className="goals-total-card">
                        <span>YOUR GOALS</span>
                        <strong>{goals.length}</strong>
                    </div>
                </header>

                {error && (
                    <div className="goals-error">
                        {error}
                    </div>
                )}

                <section className="goal-form-card">
                    <div className="goal-form-heading">
                        <div>
                            <span className="goals-eyebrow">
                                {editingGoalId ? 'MAKE AN UPDATE' : 'A NEW BEGINNING'}
                            </span>

                            <h2>
                                {editingGoalId ? 'Edit your goal' : 'What are you working towards?'}
                            </h2>

                            <p>
                                Give your next ambition a name and a direction.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="goal-form">

                        <div className="goal-form-field">
                            <label htmlFor="title">Goal title</label>

                            <input
                                id="title"
                                name="title"
                                type="text"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="e.g. Build my portfolio website"
                                required
                            />
                        </div>

                        <div className="goal-form-field">
                            <label htmlFor="description">Description</label>

                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="What does achieving this goal look like?"
                                rows={3}
                            />
                        </div>

                        <div className="goal-form-field">
                            <label htmlFor="targetDate">Target date</label>

                            <input
                                id="targetDate"
                                name="targetDate"
                                type="date"
                                value={formData.targetDate}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="goal-form-actions">
                            <button
                                type="submit"
                                className="goal-submit-button"
                            >
                                {editingGoalId ? 'Save changes' : 'Create goal'}
                            </button>

                            {editingGoalId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="goal-cancel-button"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                <section className="goals-list-section">
                    <div className="goals-list-header">
                        <div>
                            <span className="goals-eyebrow">
                                YOUR PERSONAL ROADMAP
                            </span>

                            <h2>Your goals</h2>
                        </div>

                        <span className="goals-count">
                            {goals.length} {goals.length === 1 ? 'goal' : 'goals'}
                        </span>
                    </div>

                    {loading && (
                        <p className="goals-loading">Loading your goals...</p>
                    )}

                    {!loading && goals.length === 0 && !error && (
                        <div className="goals-empty">
                            <h3>Your next chapter starts here.</h3>
                            <p>
                                You haven't created any goals yet.
                                Add your first one above to get started.
                            </p>
                        </div>
                    )}

                    {!loading && goals.length > 0 && (
                        <div className="goals-list">
                            {goals.map((goal, index) => (
                                <article className="goal-card" key={goal.id}>
                                    <div className="goal-card-top">
                                        <span className="goal-number">
                                            {String(index + 1).padStart(2, '0')}
                                        </span>

                                        <span className="goal-card-label">
                                            PERSONAL GOAL
                                        </span>
                                    </div>

                                    <h3>{goal.title}</h3>

                                    <p className="goal-description">
                                        {goal.description || 'No description added yet.'}
                                    </p>

                                    <div className="goal-card-footer">
                                        {goal.targetDate ? (
                                            <span className="goal-date">
                                                Target · {formatDate(goal.targetDate)}
                                            </span>
                                        ) : (
                                            <span className="goal-date">
                                                No target date
                                            </span>
                                        )}

                                        <div className="goal-card-actions">
                                            <Link
                                                to={`/tasks?goalId=${goal.id}`}
                                                className="goal-view-button"
                                            >
                                                View tasks
                                            </Link>

                                            <button
                                                onClick={() => handleEdit(goal)}
                                                className="goal-edit-button"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() => handleDelete(goal.id)}
                                                className="goal-delete-button"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

            </div>
        </main>
    );
}

export default Goals;
