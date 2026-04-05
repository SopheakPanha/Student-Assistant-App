import { useEffect, useMemo, useState } from 'react';
import { fetchFocusRecommendation } from '../services/focusService.js';
import { fetchTasks, toggleTaskSubtask } from '../services/taskService.js';
import { formatDate, getTaskProgress, priorityLabel } from '../utils/taskHelpers.js';

const DEFAULT_DURATION = 25;
const DURATION_PRESETS = [15, 25, 45, 60];

const formatTimer = (secondsLeft) => {
  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, '0');
  const seconds = (secondsLeft % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
};

function FocusModePage() {
  const [recommendedTask, setRecommendedTask] = useState(null);
  const [availableTasks, setAvailableTasks] = useState([]);
  const [currentTask, setCurrentTask] = useState(null);
  const [selectionSource, setSelectionSource] = useState('recommended');
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(DEFAULT_DURATION);
  const [customDuration, setCustomDuration] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_DURATION * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isSavingChecklist, setIsSavingChecklist] = useState(false);

  const loadFocusData = async ({ preserveSelection = true } = {}) => {
    setError('');

    try {
      const [recommendationResponse, tasksResponse] = await Promise.all([
        fetchFocusRecommendation(),
        fetchTasks({ status: 'pending', sortBy: 'dueDate', sortOrder: 'asc' }),
      ]);

      const recommended = recommendationResponse.task;
      const pendingTasks = tasksResponse.tasks;

      setRecommendedTask(recommended);
      setAvailableTasks(pendingTasks);
      setMessage(recommendationResponse.message);

      if (!preserveSelection) {
        setCurrentTask(recommended);
        setSelectionSource(recommended ? 'recommended' : 'manual');
        setSelectedTaskId(recommended?._id || '');
        return;
      }

      if (!currentTask && recommended) {
        setCurrentTask(recommended);
        setSelectionSource('recommended');
        setSelectedTaskId(recommended._id);
        return;
      }

      if (currentTask) {
        const updatedCurrentTask =
          pendingTasks.find((task) => task._id === currentTask._id) ||
          (recommended?._id === currentTask._id ? recommended : null);

        if (updatedCurrentTask) {
          setCurrentTask(updatedCurrentTask);
          setSelectedTaskId(updatedCurrentTask._id);
        } else {
          setCurrentTask(recommended);
          setSelectionSource(recommended ? 'recommended' : 'manual');
          setSelectedTaskId(recommended?._id || '');
        }
      }
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFocusData({ preserveSelection: false });
  }, []);

  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          window.clearInterval(interval);
          setIsRunning(false);
          setIsComplete(true);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    setIsRunning(false);
    setIsComplete(false);
    setSecondsLeft(durationMinutes * 60);
  }, [durationMinutes, currentTask?._id]);

  const timerLabel = useMemo(() => {
    if (isComplete) {
      return 'Session complete. Take a 5-minute break or switch to your next task.';
    }

    if (selectionSource === 'manual') {
      return 'You picked this task. The timer resets when you change tasks or duration.';
    }

    return 'Recommended by the system. Stay with one task for one focused session.';
  }, [isComplete, selectionSource]);

  const applyTaskSelection = (task, source) => {
    setCurrentTask(task);
    setSelectionSource(source);
    setSelectedTaskId(task?._id || '');
  };

  const handleUseRecommended = () => {
    if (!recommendedTask) {
      return;
    }

    applyTaskSelection(recommendedTask, 'recommended');
  };

  const handleChooseTask = (event) => {
    const nextTask = availableTasks.find((task) => task._id === event.target.value) || null;
    applyTaskSelection(nextTask, 'manual');
  };

  const handlePresetDuration = (minutes) => {
    setDurationMinutes(minutes);
    setCustomDuration('');
  };

  const handleCustomDurationApply = () => {
    const parsed = Number.parseInt(customDuration, 10);

    if (Number.isNaN(parsed) || parsed < 5 || parsed > 180) {
      return;
    }

    setDurationMinutes(parsed);
  };

  const handleStart = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(durationMinutes * 60);
    }

    setIsComplete(false);
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsComplete(false);
    setSecondsLeft(durationMinutes * 60);
  };

  const handleToggleSubtask = async (subtaskId) => {
    if (!currentTask) {
      return;
    }

    setIsSavingChecklist(true);

    try {
      const response = await toggleTaskSubtask(currentTask._id, subtaskId);
      const updatedTask = response.task;

      setCurrentTask(updatedTask);
      setAvailableTasks((current) =>
        current.map((task) => (task._id === updatedTask._id ? updatedTask : task)),
      );

      if (recommendedTask?._id === updatedTask._id) {
        setRecommendedTask(updatedTask);
      }
    } catch (toggleError) {
      setError(toggleError.message);
    } finally {
      setIsSavingChecklist(false);
    }
  };

  if (isLoading) {
    return <div className="page-shell centered">Preparing your focus session...</div>;
  }

  if (error && !currentTask && !recommendedTask) {
    return (
      <section className="page-shell">
        <div className="error-banner error-with-action">
          <span>{error}</span>
          <button className="ghost-button" type="button" onClick={() => loadFocusData({ preserveSelection: false })}>
            Try again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Focus mode</p>
          <h2>Deep work, with smart guidance and your control</h2>
          <p className="muted">
            Start from the app&apos;s suggestion, then choose your own task, duration, and checklist flow.
          </p>
        </div>
      </div>

      {error ? (
        <div className="error-banner error-with-action">
          <span>{error}</span>
          <button className="ghost-button" type="button" onClick={() => loadFocusData()}>
            Try again
          </button>
        </div>
      ) : null}

      <div className="focus-layout">
        <div className="focus-stack">
          <section className="card focus-card">
            <div className="focus-card-header">
              <div>
                <p className="eyebrow">Recommended task</p>
                <h3>System pick</h3>
                <p className="muted">Start here if you want the app to choose what matters most right now.</p>
              </div>
              <button className="secondary-button" type="button" onClick={() => loadFocusData({ preserveSelection: true })}>
                Get another recommendation
              </button>
            </div>

            {recommendedTask ? (
              <div className="focus-recommendation-panel">
                <div>
                  <div className="task-card-meta">
                    <span className="pill focus-source-pill">Recommended for you</span>
                    <span className={`pill priority-${recommendedTask.priority}`}>
                      {priorityLabel[recommendedTask.priority]}
                    </span>
                    <span className="pill category-pill">{recommendedTask.category || 'general'}</span>
                  </div>
                  <h3>{recommendedTask.title}</h3>
                  <p className="muted">{recommendedTask.description || 'No description provided.'}</p>
                </div>

                <div className="focus-recommendation-actions">
                  <p className="muted small">Due {formatDate(recommendedTask.dueDate)}</p>
                  <button className="primary-button" type="button" onClick={handleUseRecommended}>
                    Use this task
                  </button>
                </div>
              </div>
            ) : (
              <div className="empty-state focus-empty-state compact">
                <h3>No pending tasks to focus on right now.</h3>
                <p className="muted">{message || 'You are all caught up. Take a break or plan your next task.'}</p>
              </div>
            )}
          </section>

          <section className="card focus-selector-card">
            <div>
              <p className="eyebrow">Choose another task</p>
              <h3>Pick any incomplete task</h3>
              <p className="muted">You can override the recommendation at any time.</p>
            </div>

            <label className="field">
              <span>Choose task</span>
              <select value={selectedTaskId} onChange={handleChooseTask}>
                <option value="">Select a task</option>
                {availableTasks.map((task) => (
                  <option key={task._id} value={task._id}>
                    {task.title} - {formatDate(task.dueDate)}
                  </option>
                ))}
              </select>
            </label>
          </section>

          <section className="card focus-card">
            <div className="focus-card-header">
              <div>
                <p className="eyebrow">Current focus task</p>
                <h3>Selected task</h3>
              </div>
            </div>

            {currentTask ? (
              <div className="focus-task-content">
                <div className="task-card-meta">
                  <span className="pill focus-source-pill">
                    {selectionSource === 'recommended' ? 'Recommended for you' : 'Selected by you'}
                  </span>
                  <span className="pill category-pill">{currentTask.category || 'general'}</span>
                  <span className={`pill priority-${currentTask.priority}`}>
                    {priorityLabel[currentTask.priority]}
                  </span>
                  <span className={`pill status-${currentTask.status}`}>{currentTask.status}</span>
                </div>

                <h3>{currentTask.title}</h3>
                <p className="muted">{currentTask.description || 'No description provided.'}</p>

                <div className="focus-task-meta-grid">
                  <div className="focus-meta-card">
                    <span className="metric-label">Due date</span>
                    <strong>{formatDate(currentTask.dueDate)}</strong>
                  </div>
                  <div className="focus-meta-card">
                    <span className="metric-label">Progress</span>
                    <strong>{getTaskProgress(currentTask)}%</strong>
                  </div>
                  <div className="focus-meta-card">
                    <span className="metric-label">Subtasks</span>
                    <strong>
                      {currentTask.subtasks?.filter((subtask) => subtask.completed).length || 0}/
                      {currentTask.subtasks?.length || 0}
                    </strong>
                  </div>
                </div>

                <div className="progress-block">
                  <div className="progress-bar-track">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${getTaskProgress(currentTask)}%` }}
                    />
                  </div>
                  <p className="muted small">Switching tasks or duration resets the timer for a clean new session.</p>
                </div>

                <section className="focus-subtasks">
                  <div className="section-heading">
                    <div>
                      <p className="eyebrow">Checklist</p>
                      <h3>Work through the next step</h3>
                    </div>
                  </div>

                  {currentTask.subtasks?.length ? (
                    <div className="focus-subtask-list">
                      {currentTask.subtasks.map((subtask) => (
                        <button
                          className={`focus-subtask-item ${subtask.completed ? 'done' : ''}`}
                          key={subtask._id || subtask.title}
                          type="button"
                          onClick={() => handleToggleSubtask(subtask._id)}
                          disabled={isSavingChecklist}
                        >
                          <span className="focus-subtask-checkbox">{subtask.completed ? 'OK' : ''}</span>
                          <span>{subtask.title}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="muted">No subtasks yet. Focus on completing the main task in this session.</p>
                  )}
                </section>
              </div>
            ) : (
              <div className="empty-state focus-empty-state compact">
                <h3>Choose a task to begin.</h3>
                <p className="muted">Use the recommendation above or select another pending task.</p>
              </div>
            )}
          </section>
        </div>

        <div className="focus-stack">
          <section className="card timer-card">
            <div>
              <p className="eyebrow">Session settings</p>
              <h3>Focus duration</h3>
            </div>

            <div className="duration-presets">
              {DURATION_PRESETS.map((minutes) => (
                <button
                  key={minutes}
                  className={`filter-pill-button ${durationMinutes === minutes ? 'active' : ''}`}
                  type="button"
                  onClick={() => handlePresetDuration(minutes)}
                >
                  {minutes} min
                </button>
              ))}
            </div>

            <div className="custom-duration-row">
              <label className="field">
                <span>Custom duration</span>
                <input
                  type="number"
                  min="5"
                  max="180"
                  step="5"
                  value={customDuration}
                  onChange={(event) => setCustomDuration(event.target.value)}
                  placeholder="Enter minutes"
                />
              </label>
              <button className="ghost-button" type="button" onClick={handleCustomDurationApply}>
                Set duration
              </button>
            </div>
          </section>

          <section className="card timer-card">
            <div>
              <p className="eyebrow">Pomodoro</p>
              <h3>Focus timer</h3>
            </div>

            <div className="timer-display">{formatTimer(secondsLeft)}</div>
            <p className="muted timer-caption">{timerLabel}</p>

            <div className="timer-actions">
              <button className="primary-button" type="button" onClick={handleStart} disabled={isRunning || !currentTask}>
                Start
              </button>
              <button className="ghost-button" type="button" onClick={handlePause} disabled={!isRunning}>
                Pause
              </button>
              <button className="secondary-button" type="button" onClick={handleReset}>
                Reset
              </button>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}

export default FocusModePage;
