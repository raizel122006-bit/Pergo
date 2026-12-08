
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
    getTasks,
    createTask,
    updateTask,
    deleteTask
} from '../services/taskService';

function Tasks() {
    const [searchParams] = useSearchParams();
    const goalId = searchParams.get('goalId');

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingTaskId, setEditingTaskId] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        dueDate: ''
    });

    const completedCount = tasks.filter(task => task.isCompleted).length;
    const pendingCount = tasks.length - completedCount;
    const completionRate = tasks.length
        ? Math.round((completedCount / tasks.length) * 100)
        : 0;

    useEffect(() => {
        async function loadTasks() {
            try {
                setLoading(true);
                const data = await getTasks(goalId);
                setTasks(data);
                setError('');
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        if (goalId) {
            loadTasks();
        } else {
            setError('No goal selected. Please open tasks from one of your goals.');
            setLoading(false);
        }
    }, [goalId]);

    function handleChange(e) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    function resetForm() {
        setEditingTaskId(null);
        setFormData({
            title: '',
            description: '',
            dueDate: ''
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        try {
            const taskData = {
                ...formData,
                dueDate: formData.dueDate || null,
                goalId: Number(goalId)
            };

            if (editingTaskId) {
                const existingTask = tasks.find(
                    task => task.id === editingTaskId
                );

                const updatedTask = await updateTask(editingTaskId, {
                    ...taskData,
                    isCompleted: existingTask.isCompleted
                });

                setTasks(currentTasks =>
                    currentTasks.map(task =>
                        task.id === editingTaskId ? updatedTask : task
                    )
                );
            } else {
                const newTask = await createTask(taskData);
                setTasks(currentTasks => [...currentTasks, newTask]);
            }

            resetForm();
        } catch (error) {
            setError(error.message);
        }
    }

    function handleEdit(task) {
        setEditingTaskId(task.id);
        setFormData({
            title: task.title,
            description: task.description,
            dueDate: task.dueDate ? task.dueDate.split('T')[0] : ''
        });

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    async function handleToggleComplete(task) {
        try {
            const updatedTask = await updateTask(task.id, {
                title: task.title,
                description: task.description,
                dueDate: task.dueDate,
                isCompleted: !task.isCompleted
            });

            setTasks(currentTasks =>
                currentTasks.map(t =>
                    t.id === task.id ? updatedTask : t
                )
            );
        } catch (error) {
            setError(error.message);
        }
    }

    async function handleDelete(id) {
        if (!window.confirm('Delete this task?')) return;

        try {
            await deleteTask(id);
            setTasks(currentTasks =>
                currentTasks.filter(task => task.id !== id)
            );
        } catch (error) {
            setError(error.message);
        }
    }

    if (loading) {
        return (
            <div className="tasks-page">
                <div className="tasks-container">
                    <p className="tasks-loading">Loading your tasks...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="tasks-page">
            <div className="tasks-container">

                <header className="tasks-header">
                    <span className="tasks-eyebrow">
                        YOUR PERSONAL WORKSPACE
                    </span>

                    <h1>
                        My <span>Tasks.</span>
                    </h1>

                    <p className="tasks-subtitle">
                        Turn your goals into manageable steps and keep
                        track of your progress.
                    </p>
                </header>

                {error && (
                    <div className="tasks-error">
                        {error}
                    </div>
                )}

                {/* Task statistics */}

                <section className="tasks-overview">
                    <div className="tasks-stat-card">
                        <span className="tasks-stat-label">
                            Total tasks
                        </span>
                        <span className="tasks-stat-value">
                            {tasks.length}
                        </span>
                    </div>

                    <div className="tasks-stat-card">
                        <span className="tasks-stat-label">
                            Completed
                        </span>
                        <span className="tasks-stat-value">
                            {completedCount}
                        </span>
                    </div>

                    <div className="tasks-stat-card">
                        <span className="tasks-stat-label">
                            Still to do
                        </span>
                        <span className="tasks-stat-value">
                            {pendingCount}
                        </span>
                    </div>
                </section>

                {/* Progress bar */}

                <section className="tasks-progress">
                    <div className="tasks-progress-heading">
                        <span>Task completion</span>
                        <strong>{completionRate}%</strong>
                    </div>

                    <div className="tasks-progress-track">
                        <div
                            className="tasks-progress-fill"
                            style={{ width: `${completionRate}%` }}
                        />
                    </div>
                </section>

                {/* Task creation form */}

                <section className="tasks-section">
                    <div className="tasks-section-header">
                        <div>
                            <span className="tasks-eyebrow">
                                {editingTaskId ? 'UPDATE TASK' : 'NEW ADDITION'}
                            </span>

                            <h2>
                                {editingTaskId ? 'Edit your task' : 'Create a task'}
                            </h2>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="task-form">
                        <div className="task-form-group full-width">
                            <label htmlFor="task-title">Task title</label>
                            <input
                                id="task-title"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="What do you want to accomplish?"
                                required
                            />
                        </div>

                        <div className="task-form-group full-width">
                            <label htmlFor="task-description">
                                Description
                            </label>

                            <textarea
                                id="task-description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Add a little more detail..."
                            />
                        </div>

                        <div className="task-form-group">
                            <label htmlFor="task-due-date">
                                Due date
                            </label>

                            <input
                                id="task-due-date"
                                type="date"
                                name="dueDate"
                                value={formData.dueDate}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="task-form-actions">
                            <button
                                type="submit"
                                className="task-primary-button"
                            >
                                {editingTaskId ? 'Save changes' : 'Add task'}
                            </button>

                            {editingTaskId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="task-secondary-button"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                {/* Task list */}

                <section className="tasks-section task-list-section">
                    <div className="tasks-section-header">
                        <div>
                            <span className="tasks-eyebrow">
                                YOUR ACTION PLAN
                            </span>
                            <h2>Task list</h2>
                        </div>

                        <span className="task-count-badge">
                            {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
                        </span>
                    </div>

                    {tasks.length === 0 ? (
                        <div className="tasks-empty">
                            <h3>Your list is waiting.</h3>
                            <p>
                                Add your first task above and start making
                                progress towards your goal.
                            </p>
                        </div>
                    ) : (
                        <div className="task-list">
                            {tasks.map(task => (
                                <article
                                    key={task.id}
                                    className={`task-card ${task.isCompleted ? 'completed' : ''}`}
                                >
                                    <input
                                        type="checkbox"
                                        className="task-checkbox"
                                        checked={task.isCompleted}
                                        onChange={() => handleToggleComplete(task)}
                                        aria-label={`Mark ${task.title} as ${task.isCompleted ? 'incomplete' : 'complete'}`}
                                    />

                                    <div className="task-content">
                                        <h3 className="task-title">
                                            {task.title}
                                        </h3>

                                        {task.description && (
                                            <p className="task-description">
                                                {task.description}
                                            </p>
                                        )}

                                        <div className="task-meta">
                                            {task.dueDate && (
                                                <span className="task-date">
                                                    Due {task.dueDate.split('T')[0]}
                                                </span>
                                            )}

                                            <span className={`task-status ${task.isCompleted ? 'completed' : ''}`}>
                                                {task.isCompleted ? 'Completed' : 'In progress'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="task-actions">
                                        <button
                                            onClick={() => handleEdit(task)}
                                            className="task-edit-button"
                                        >
                                            Edit
                                        </button>

                                        <button
                                            onClick={() => handleDelete(task.id)}
                                            className="task-delete-button"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

            </div>
        </div>
    );
}

export default Tasks;
