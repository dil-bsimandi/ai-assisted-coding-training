import { format, parseISO, isValid, isBefore, startOfDay } from 'date-fns';

export const formatDueDate = (dueDateString: string): string => {
  try {
    const date = parseISO(dueDateString);
    if (!isValid(date)) return '';
    return format(date, 'PP'); // e.g., "Jan 1, 2024"
  } catch {
    return '';
  }
};

export const isValidDueDate = (dueDateString: string): boolean => {
  try {
    const date = parseISO(dueDateString);
    return isValid(date);
  } catch {
    return false;
  }
};

export const isOverdue = (dueDateString: string, completed: boolean): boolean => {
  if (completed || !dueDateString) return false;
  try {
    const dueDate = parseISO(dueDateString);
    if (!isValid(dueDate)) return false;
    return isBefore(dueDate, startOfDay(new Date()));
  } catch {
    return false;
  }
};

export const formatDateForInput = (dueDateString: string): string => {
  try {
    const date = parseISO(dueDateString);
    if (!isValid(date)) return '';
    return format(date, 'yyyy-MM-dd');
  } catch {
    return '';
  }
};
