
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { getGoals } from '../services/goalService';
import { getTasks } from '../services/taskService';

function Dashboard() {
    const [goals, setGoals] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadDashboard() {
            try {
                const goalData = await getGoals();
                setGoals(goalData);

                const taskGroups = await Promise.all(
                    goalData.map(goal => getTasks(goal.id))
                );

                setTasks(taskGroups.flat());
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        loadDashboard();
    }, []);

    const completedGoals = goals.filter(goal => goal.isCompleted).length;
    const activeGoals = goals.length - completedGoals;

    const completedTasks = tasks.filter(task => task.isCompleted).length;
    const pendingTasks = tasks.length - completedTasks;

    const progress = tasks.length > 0
        ? Math.round((completedTasks / tasks.length) * 100)
        : 0;

    const recentTasks = [...tasks]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 4);

    const activeGoalList = goals
        .filter(goal => !goal.isCompleted)
        .slice(0, 4);

    function formatDate(date) {
        if (!date) return 'No deadline';

        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    if (loading) {
        return (
            <div className="dashboard-page">
                <p className="dashboard-loading">Loading your dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-page">
            <div className="dashboard-container">

                {/* Header */}

                <header className="dashboard-header">
                    <div>
                        <span className="dashboard-eyebrow">
                            YOUR PERSONAL WORKSPACE
                        </span>

                        <h1>
                            Your Overview<span>.</span>
                        </h1>

                        <p>
                            Here's where your goals and progress stand.
                        </p>
                    </div>

                    <Link to="/goals" className="dashboard-add-button">
                        + New Goal
                    </Link>
                </header>

                {error && (
                    <div className="dashboard-error">
                        {error}
                    </div>
                )}

                {/* Main progress section */}

                <section className="dashboard-hero">
                    <div className="dashboard-hero-content">
                        <span className="dashboard-eyebrow">
                            YOUR PROGRESS
                        </span>

                        <h2>Every step counts.</h2>

                        <p>
                            Keep moving forward, one task at a time.
                        </p>

                        <div className="dashboard-progress-details">
                            <div>
                                <strong>{completedTasks}</strong>
                                <span>Tasks completed</span>
                            </div>

                            <div>
                                <strong>{pendingTasks}</strong>
                                <span>Tasks remaining</span>
                            </div>
                        </div>
                    </div>

                    <div className="dashboard-progress-wheel">
                        <div
                            className="progress-wheel"
                            style={{
                                '--progress': `${progress}%`
                            }}
                        >
                            <div className="progress-wheel-inner">
                                <strong>{progress}%</strong>
                                <span>COMPLETE</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Statistics */}

                <section className="dashboard-stats">
                    <div className="dashboard-stat-card">
                        <span className="dashboard-stat-label">
                            Total goals
                        </span>
                        <strong>{goals.length}</strong>
                        <span className="dashboard-stat-note">
                            All your ambitions
                        </span>
                    </div>

                    <div className="dashboard-stat-card">
                        <span className="dashboard-stat-label">
                            Active goals
                        </span>
                        <strong>{activeGoals}</strong>
                        <span className="dashboard-stat-note">
                            Still in progress
                        </span>
                    </div>

                    <div className="dashboard-stat-card">
                        <span className="dashboard-stat-label">
                            Completed goals
                        </span>
                        <strong>{completedGoals}</strong>
                        <span className="dashboard-stat-note">
                            Goals achieved
                        </span>
                    </div>

                    <div className="dashboard-stat-card">
                        <span className="dashboard-stat-label">
                            Completed tasks
                        </span>
                        <strong>{completedTasks}</strong>
                        <span className="dashboard-stat-note">
                            Small wins add up
                        </span>
                    </div>
                </section>

                {/* Goals and recent tasks */}

                <section className="dashboard-content-grid">

                    <div className="dashboard-panel">
                        <div className="dashboard-panel-header">
                            <div>
                                <span className="dashboard-eyebrow">
                                    WHAT YOU'RE WORKING ON
                                </span>
                                <h2>Active goals</h2>
                            </div>

                            <Link to="/goals">
                                View all
                            </Link>
                        </div>

                        {activeGoalList.length === 0 ? (
                            <div className="dashboard-empty">
                                <p>No active goals yet.</p>
                                <Link to="/goals">Create your first goal</Link>
                            </div>
                        ) : (
                            <div className="dashboard-goal-list">
                                {activeGoalList.map(goal => (
                                    <div
                                        key={goal.id}
                                        className="dashboard-goal-item"
                                    >
                                        <div className="dashboard-goal-info">
                                            <h3>{goal.title}</h3>

                                            <p>
                                                {goal.description || 'No description added'}
                                            </p>
                                        </div>

                                        <span className="dashboard-goal-date">
                                            {formatDate(goal.targetDate)}
                                        </span>

                                        <Link
                                            to={`/tasks?goalId=${goal.id}`}
                                            className="dashboard-goal-link"
                                        >
                                            Tasks
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="dashboard-panel">
                        <div className="dashboard-panel-header">
                            <div>
                                <span className="dashboard-eyebrow">
                                    YOUR LATEST WORK
                                </span>
                                <h2>Recent tasks</h2>
                            </div>

                            <Link to="/goals">
                                Goals
                            </Link>
                        </div>

                        {recentTasks.length === 0 ? (
                            <div className="dashboard-empty">
                                <p>No tasks created yet.</p>
                                <Link to="/goals">Explore your goals</Link>
                            </div>
                        ) : (
                            <div className="dashboard-recent-list">
                                {recentTasks.map(task => (
                                    <div
                                        key={task.id}
                                        className="dashboard-recent-item"
                                    >
                                        <span className={`dashboard-task-indicator ${task.isCompleted ? 'done' : ''}`} />

                                        <div className="dashboard-recent-info">
                                            <h3 className={task.isCompleted ? 'done' : ''}>
                                                {task.title}
                                            </h3>

                                            <span>
                                                {task.isCompleted ? 'Completed' : 'In progress'}
                                            </span>
                                        </div>

                                        <Link
                                            to={`/tasks?goalId=${task.goalId}`}
                                            className="dashboard-task-link"
                                        >
                                            View
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </section>
            </div>
        </div>
    );
}

export default Dashboard;
