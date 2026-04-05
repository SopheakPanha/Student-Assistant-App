const priorityScore = {
  high: 3,
  medium: 2,
  low: 1,
};

const msPerDay = 24 * 60 * 60 * 1000;

export const serializeTaskInsights = (task) => {
  const totalSubtasks = task.subtasks?.length || 0;
  const completedSubtasks = task.subtasks?.filter((subtask) => subtask.completed).length || 0;

  return {
    ...task,
    progress: totalSubtasks === 0 ? (task.status === 'completed' ? 100 : 0) : Math.round((completedSubtasks / totalSubtasks) * 100),
    totalSubtasks,
    completedSubtasks,
  };
};

export const buildTaskSummary = (tasks) => {
  const now = new Date();
  const upcomingWindow = new Date(now);
  upcomingWindow.setDate(upcomingWindow.getDate() + 7);

  const completedTasks = tasks.filter((task) => task.status === 'completed').length;
  const overdueTasks = tasks.filter(
    (task) => task.status !== 'completed' && new Date(task.dueDate) < now,
  ).length;
  const upcomingTasks = tasks.filter((task) => {
    const dueDate = new Date(task.dueDate);
    return task.status !== 'completed' && dueDate >= now && dueDate <= upcomingWindow;
  }).length;

  const upcomingPlanner = tasks
    .filter((task) => {
      const dueDate = new Date(task.dueDate);
      return task.status !== 'completed' && dueDate >= now;
    })
    .sort((first, second) => new Date(first.dueDate) - new Date(second.dueDate))
    .slice(0, 5)
    .map(serializeTaskInsights);

  const overdueList = tasks
    .filter((task) => task.status !== 'completed' && new Date(task.dueDate) < now)
    .sort((first, second) => new Date(first.dueDate) - new Date(second.dueDate))
    .slice(0, 3)
    .map(serializeTaskInsights);

  return {
    totalTasks: tasks.length,
    completedTasks,
    overdueTasks,
    upcomingTasks,
    upcomingPlanner,
    overdueList,
  };
};

export const pickRecommendedTask = (tasks) => {
  const pendingTasks = tasks.filter((task) => task.status !== 'completed');

  if (pendingTasks.length === 0) {
    return null;
  }

  return serializeTaskInsights(
    pendingTasks.sort((first, second) => {
      const dueDateDiff = new Date(first.dueDate) - new Date(second.dueDate);

      if (dueDateDiff !== 0) {
        return dueDateDiff;
      }

      const priorityDiff = priorityScore[second.priority] - priorityScore[first.priority];

      if (priorityDiff !== 0) {
        return priorityDiff;
      }

      return new Date(second.createdAt || 0) - new Date(first.createdAt || 0);
    })[0],
  );
};

export const pickFocusTask = (tasks) => {
  const pendingTasks = tasks.filter((task) => task.status !== 'completed');

  if (pendingTasks.length === 0) {
    return null;
  }

  const now = new Date();

  return serializeTaskInsights(
    pendingTasks.sort((first, second) => {
      const firstOverdue = new Date(first.dueDate) < now;
      const secondOverdue = new Date(second.dueDate) < now;

      if (firstOverdue !== secondOverdue) {
        return firstOverdue ? -1 : 1;
      }

      const dueDateDiff = new Date(first.dueDate) - new Date(second.dueDate);

      if (dueDateDiff !== 0) {
        return dueDateDiff;
      }

      const priorityDiff = priorityScore[second.priority] - priorityScore[first.priority];

      if (priorityDiff !== 0) {
        return priorityDiff;
      }

      const firstProgress = serializeTaskInsights(first).progress;
      const secondProgress = serializeTaskInsights(second).progress;

      if (firstProgress !== secondProgress) {
        return firstProgress - secondProgress;
      }

      return new Date(second.createdAt || 0) - new Date(first.createdAt || 0);
    })[0],
  );
};
