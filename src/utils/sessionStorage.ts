import type { Todo } from '../types/Todo';
import { isValidDueDate } from './dateUtils';

const TODOS_STORAGE_KEY = 'todos';

export const saveTodos = (todos: Todo[]): void => {
  try {
    sessionStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    console.warn('Failed to save todos to session storage:', error);
  }
};

export const loadTodos = (): Todo[] => {
  try {
    const stored = sessionStorage.getItem(TODOS_STORAGE_KEY);
    if (!stored) return [];

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isValidTodo).map(todo => ({
      ...todo,
      // Ensure dueDate is either a valid string or undefined
      dueDate: todo.dueDate && isValidDueDate(todo.dueDate) ? todo.dueDate : undefined,
    }));
  } catch (error) {
    console.warn('Failed to load todos from session storage:', error);
    return [];
  }
};

const isValidTodo = (item: unknown): item is Todo => {
  if (!item || typeof item !== 'object' || item === null) {
    return false;
  }

  const obj = item as Record<string, unknown>;

  return (
    'id' in obj &&
    'title' in obj &&
    'description' in obj &&
    'completed' in obj &&
    typeof obj.id === 'string' &&
    typeof obj.title === 'string' &&
    typeof obj.description === 'string' &&
    typeof obj.completed === 'boolean' &&
    // Due date is optional - can be undefined, null, or valid string
    (!('dueDate' in obj) ||
      obj.dueDate === undefined ||
      obj.dueDate === null ||
      (typeof obj.dueDate === 'string' && (obj.dueDate === '' || isValidDueDate(obj.dueDate))))
  );
};
