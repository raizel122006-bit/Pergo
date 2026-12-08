
import { useState, useEffect } from 'react';
import { generatePlan } from '../services/aiService';
import { getGoals } from '../services/goalService';
import { Link } from 'react-router';
import { createTask } from '../services/taskService';

function AiPlanner() {
    const [goals, setGoals] = useState([]);
    const [selectedGoalId, setSelectedGoalId] = useState('');
    const [goal, setGoal] = useState('');
    const [targetDate, setTargetDate] = useState('');
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingGoals, setLoadingGoals] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState('');

    useEffect(() => {
        async function fetchGoals() {
            try {
                const data = await getGoals();
                setGoals(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoadingGoals(false);
            }
        }

        fetchGoals();
    }, []);

    async function handleGeneratePlan(e) {
        e.preventDefault();

        if (!selectedGoalId) {
            setError('Please select a goal first.');
            return;
        }

        setLoading(true);
        setError('');
        setTasks([]);

        try {
            const planData = {
                goal,
                targetDate: targetDate || null
            };

            const result = await generatePlan(planData);

            setTasks(result.tasks);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleSaveTasks() {
        setSaving(true);
        setError('');
        setSaveMessage('');

        try {
            await Promise.all(
                tasks.map((task) =>
                    createTask({
                        title: task.title,
                        description: task.description,
                        dueDate: task.dueDate || null,
                        goalId: Number(selectedGoalId)
                    })
                )
            );

            setSaveMessage('Your tasks have been saved successfully!');
            setTasks([]);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <main className="ai-planner-page">
            <div className="ai-planner-container">

                <header className="ai-planner-header">
                    <span className="ai-planner-label">
                        PERGO PLANNING STUDIO
                    </span>

                    <h1>
                        A plan for your <span>next big thing.</span>
                    </h1>

                    <p>
                        Choose one of your goals and let Pergo help you
                        turn it into manageable steps.
                    </p>
                </header>

                <section className="ai-planner-workspace">

                    <div className="ai-planner-intro">
                        <span className="ai-planner-label">
                            LET'S GET STARTED
                        </span>

                        <h2>What's on your mind?</h2>

                        <p>
                            Select a goal to organize your plan under,
                            then tell us what you want to accomplish.
                        </p>
                    </div>

                    <form
                        className="ai-planner-form"
                        onSubmit={handleGeneratePlan}
                    >
                        <div className="ai-form-group">
                            <label htmlFor="selectedGoal">
                                Which goal is this plan for?
                            </label>

                            {loadingGoals ? (
                                <p>Loading your goals...</p>
                            ) : goals.length === 0 ? (
                                <p className="ai-no-goals">
                                    You haven't created any goals yet.
                                    <Link to="/goals"> Create a goal first.</Link>
                                </p>
                            ) : (
                                <select
                                    id="selectedGoal"
                                    value={selectedGoalId}
                                    onChange={(e) => setSelectedGoalId(e.target.value)}
                                    required
                                >
                                    <option value="">Select a goal</option>

                                    {goals.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.title}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>

                        <div className="ai-form-group">
                            <label htmlFor="goal">
                                Describe what you want to achieve
                            </label>

                            <textarea
                                id="goal"
                                value={goal}
                                onChange={(e) => setGoal(e.target.value)}
                                placeholder="Describe the outcome you're working towards and any important details..."
                                required
                                rows={5}
                            />
                        </div>

                        <div className="ai-form-group">
                            <label htmlFor="targetDate">
                                When would you like to achieve it?
                                <span> Optional</span>
                            </label>

                            <input
                                id="targetDate"
                                type="date"
                                value={targetDate}
                                onChange={(e) => setTargetDate(e.target.value)}
                            />
                        </div>

                        {error && (
                            <p className="ai-error">{error}</p>
                        )}

                        <button
                            type="submit"
                            className="ai-generate-button"
                            disabled={loading || loadingGoals || goals.length === 0 || !goal.trim()}
                        >
                            {loading ? 'Creating your plan...' : 'Generate my plan'}
                        </button>
                    </form>

                    {loading && (
                        <div className="ai-loading">
                            <span className="ai-loading-line" />
                            <p>Putting your plan together...</p>
                        </div>
                    )}
                </section>

                {tasks.length > 0 && (
                    <section className="ai-generated-section">
                        <div className="ai-results-header">
                            <div>
                                <span className="ai-planner-label">
                                    YOUR GENERATED ROADMAP
                                </span>

                                <h2>Your plan, broken down.</h2>

                                <p>
                                    Review these suggested steps before
                                    adding them to your goal.
                                </p>
                            </div>

                            <span className="ai-task-count">
                                {tasks.length} {tasks.length === 1 ? 'step' : 'steps'}
                            </span>
                        </div>

                        <div className="ai-task-list">
                            {tasks.map((task, index) => (
                                <article className="ai-task-card" key={index}>
                                    <div className="ai-task-number">
                                        {String(index + 1).padStart(2, '0')}
                                    </div>

                                    <div className="ai-task-content">
                                        <h3>{task.title}</h3>
                                        <p>{task.description}</p>

                                        {task.dueDate && (
                                            <span className="ai-task-date">
                                                Target · {new Date(task.dueDate).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>

                        <div className="ai-save-section">
                            {saveMessage && (
                                <p className="ai-save-message">{saveMessage}</p>
                            )}

                            <button
                                type="button"
                                className="ai-save-button"
                                onClick={handleSaveTasks}
                                disabled={saving || tasks.length === 0}
                            >
                                {saving ? 'Saving tasks...' : 'Save tasks to my goal'}
                            </button>
                        </div>`
                    </section>
                )}

            </div>
        </main>
    );
}

export default AiPlanner;
