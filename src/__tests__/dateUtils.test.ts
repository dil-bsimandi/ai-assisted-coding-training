import { describe, it, expect } from 'vitest';
import { formatDueDate, isValidDueDate, isOverdue, formatDateForInput } from '../utils/dateUtils';

describe('dateUtils', () => {
  describe('formatDueDate', () => {
    it('formats valid dates correctly', () => {
      expect(formatDueDate('2024-12-25')).toBe('Dec 25, 2024');
      expect(formatDueDate('2024-01-01')).toBe('Jan 1, 2024');
    });

    it('handles invalid dates gracefully', () => {
      expect(formatDueDate('invalid')).toBe('');
      expect(formatDueDate('')).toBe('');
      expect(formatDueDate('2024-13-45')).toBe('');
    });
  });

  describe('isValidDueDate', () => {
    it('validates correct ISO date strings', () => {
      expect(isValidDueDate('2024-12-25')).toBe(true);
      expect(isValidDueDate('2024-01-01')).toBe(true);
    });

    it('rejects invalid date strings', () => {
      expect(isValidDueDate('invalid')).toBe(false);
      expect(isValidDueDate('')).toBe(false);
      expect(isValidDueDate('2024-13-45')).toBe(false);
    });
  });

  describe('isOverdue', () => {
    it('identifies overdue items correctly', () => {
      expect(isOverdue('2020-01-01', false)).toBe(true);
      expect(isOverdue('2030-01-01', false)).toBe(false);
    });

    it('does not mark completed items as overdue', () => {
      expect(isOverdue('2020-01-01', true)).toBe(false);
    });

    it('handles empty or invalid dates', () => {
      expect(isOverdue('', false)).toBe(false);
      expect(isOverdue('invalid', false)).toBe(false);
    });
  });

  describe('formatDateForInput', () => {
    it('formats dates for input fields', () => {
      expect(formatDateForInput('2024-12-25')).toBe('2024-12-25');
    });

    it('handles invalid dates gracefully', () => {
      expect(formatDateForInput('invalid')).toBe('');
      expect(formatDateForInput('')).toBe('');
    });
  });
});
