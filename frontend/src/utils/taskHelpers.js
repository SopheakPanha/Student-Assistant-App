export const formatDate = (value) =>
  new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));

export const formatDateTime = (value) =>
  new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));

export const formatDateInputValue = (value) => {
  const date = new Date(value);
  const timezoneOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - timezoneOffset).toISOString().split('T')[0];
};

export const priorityLabel = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const createEmptyTaskValues = () => ({
  title: '',
  description: '',
  category: 'general',
  tagsText: '',
  dueDate: '',
  priority: 'medium',
  status: 'pending',
  subtasks: [],
});

export const normalizeTaskToFormValues = (task) => ({
  title: task.title || '',
  description: task.description || '',
  category: task.category || 'general',
  tagsText: (task.tags || []).join(', '),
  dueDate: task.dueDate ? formatDateInputValue(task.dueDate) : '',
  priority: task.priority || 'medium',
  status: task.status || 'pending',
  subtasks: (task.subtasks || []).map((subtask) => ({
    title: subtask.title,
    completed: Boolean(subtask.completed),
  })),
});

export const buildTaskPayload = (values) => ({
  title: values.title.trim(),
  description: values.description.trim(),
  category: values.category.trim() || 'general',
  tags: values.tagsText
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean),
  dueDate: values.dueDate,
  priority: values.priority,
  status: values.status,
  subtasks: values.subtasks
    .map((subtask) => ({
      title: subtask.title.trim(),
      completed: Boolean(subtask.completed),
    }))
    .filter((subtask) => subtask.title),
});

export const getTaskProgress = (task) => {
  const totalSubtasks = task.totalSubtasks ?? task.subtasks?.length ?? 0;
  const completedSubtasks =
    task.completedSubtasks ?? task.subtasks?.filter((subtask) => subtask.completed).length ?? 0;

  if (totalSubtasks === 0) {
    return task.status === 'completed' ? 100 : 0;
  }

  return Math.round((completedSubtasks / totalSubtasks) * 100);
};

export const isTaskOverdue = (task) =>
  task.status !== 'completed' && new Date(task.dueDate) < new Date();

export const getGreetingMessage = (name) => {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return `${greeting}${name ? `, ${name}` : ''}`;
};
