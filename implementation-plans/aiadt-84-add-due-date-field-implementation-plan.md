# AIADT-84 – Add Due Date field to todos - Implementation Plan

**[AI generated] [Implementation prompt]**

## Context

**Original Jira Ticket**: AIADT-84 - Add Due Date field to todos

**Business Value**: Allow users to set and view deadlines for tasks, enabling better prioritization and time-management.

**Scope**:

- Extend Todo data model with optional due date
- If persistence is already implemented, persist due date to sessionStorage
- UI: Add date picker to create/edit modal, display due date in list
- Basic validation and graceful handling of missing/invalid values
- Update unit tests

**Out of Scope**:

- Reminder notifications, calendar sync, automatic sorting
- API/backend persistence (future work)

**Technical Details from Ticket**:

- Add `dueDate?: string` (ISO 8601) to `Todo` interface
- Update `addTodo`, `editTodo`, validation helpers
- Use `@mui/x-date-pickers` DatePicker; wrap app in `LocalizationProvider` (AdapterDateFns)
- Modify storage utils to validate/parse `dueDate`
- Display due date with `format(new Date(dueDate), 'PP')`; visually differentiate overdue items (optional badge)

**Current Codebase Analysis**:

- Todo interface currently has: `id`, `title`, `description`, `completed`, `createdAt`
- TodoContext provides: `addTodo`, `editTodo`, `toggleTodoCompletion`, `deleteTodo`
- TodoModal supports create/edit modes with title, description, and completed checkbox
- TodoItem displays todos in a list with completion checkbox and delete button
- No session storage persistence currently implemented
- Current dependencies include Material-UI but not date pickers

## Task List

### Task 1: Install Required Dependencies

**Status**: TODO
**Depends On**: None
**Description**:
Install the required date picker dependencies and date formatting utilities.

**Code Snippets**:

```bash
npm install @mui/x-date-pickers date-fns
```

**Verification**:

- Dependencies are added to package.json
- No installation errors occur
- Project builds successfully after installation

### Task 2: Update Todo Type Interface

**Status**: TODO
**Depends On**: None
**Description**:
Add the optional `dueDate` field to the Todo interface to support due date functionality.

**Code Snippets**:

```typescript
// src/types/Todo.ts
export interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: Date;
  dueDate?: string; // ISO 8601 date string (YYYY-MM-DD)
}
```

**Verification**:

- Todo interface includes the new dueDate field
- TypeScript compilation passes
- Existing code continues to work with the optional field

### Task 3: Update TodoContext for Due Date Support

**Status**: TODO
**Depends On**: [2]
**Description**:
Modify the TodoContext to handle due dates in addTodo and editTodo functions. Update the context type interface to reflect the new function signatures.

**Code Snippets**:

```typescript
// src/contexts/TodoContextType.ts
export interface TodoContextType {
  todos: Todo[];
  addTodo: (title: string, description: string, dueDate?: string) => void;
  editTodo: (id: string, updates: Partial<Todo>) => void;
  toggleTodoCompletion: (id: string) => void;
  deleteTodo: (id: string) => void;
}

// src/contexts/TodoContext.tsx - addTodo function update
const addTodo = (title: string, description: string, dueDate?: string) => {
  const newTodo: Todo = {
    id: uuidv4(),
    title,
    description,
    completed: false,
    createdAt: new Date(),
    ...(dueDate && { dueDate }), // Only add dueDate if provided
  };
  setTodos([...todos, newTodo]);
};
```

**Verification**:

- addTodo function accepts optional dueDate parameter
- editTodo function can update dueDate through the updates parameter
- Context type interface matches implementation
- Existing functionality remains intact

### Task 4: Create Date Utility Functions

**Status**: TODO
**Depends On**: [1]
**Description**:
Create utility functions for date validation, formatting, and overdue detection to be used across components.

**Code Snippets**:

```typescript
// src/utils/dateUtils.ts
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
```

**Verification**:

- All utility functions handle invalid dates gracefully
- formatDueDate returns empty string for invalid dates
- isOverdue correctly identifies overdue items
- Functions work with ISO date strings

### Task 5: Setup LocalizationProvider in App

**Status**: TODO
**Depends On**: [1]
**Description**:
Wrap the application with Material-UI's LocalizationProvider to enable date picker functionality using AdapterDateFns.

**Code Snippets**:

```typescript
// src/main.tsx or src/App.tsx
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// Wrap the app with LocalizationProvider
<LocalizationProvider dateAdapter={AdapterDateFns}>
  <ThemeProvider theme={theme}>
    <TodoProvider>
      <Layout />
    </TodoProvider>
  </ThemeProvider>
</LocalizationProvider>
```

**Verification**:

- LocalizationProvider wraps the application
- Date pickers work correctly when added to components
- No console errors related to date adapter

### Task 6: Update TodoModal with Due Date Picker

**Status**: TODO
**Depends On**: [3, 4, 5]
**Description**:
Add a date picker to the TodoModal for selecting due dates. Include validation and the ability to clear the due date.

**Code Snippets**:

```typescript
// src/components/TodoModal/TodoModal.tsx
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { formatDateForInput, isValidDueDate } from '../../utils/dateUtils';

// Add to component state
const [dueDate, setDueDate] = useState<string>('');

// Add to useEffect for form reset/load
useEffect(() => {
  if (isOpen) {
    if (mode === 'edit' && initialValues) {
      setTitle(initialValues.title);
      setDescription(initialValues.description);
      setCompleted(initialValues.completed);
      setDueDate(initialValues.dueDate || '');
    } else {
      setTitle('');
      setDescription('');
      setCompleted(false);
      setDueDate('');
    }
    setTitleError('');
  }
}, [isOpen, mode, initialValues]);

// Add to handleSubmit
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();

  if (!validateForm()) return;

  const dueDateValue = dueDate && isValidDueDate(dueDate) ? dueDate : undefined;

  if (mode === 'create') {
    addTodo(title.trim(), description.trim(), dueDateValue);
  } else if (mode === 'edit' && initialValues) {
    editTodo(initialValues.id, {
      title: title.trim(),
      description: description.trim(),
      completed,
      dueDate: dueDateValue,
    });
  }
  onClose();
};

// Add to JSX in DialogContent
<DatePicker
  label="Due Date (Optional)"
  value={dueDate ? new Date(dueDate) : null}
  onChange={(newValue) => {
    if (newValue) {
      setDueDate(format(newValue, 'yyyy-MM-dd'));
    } else {
      setDueDate('');
    }
  }}
  slotProps={{
    textField: {
      fullWidth: true,
      inputProps: { 'data-testid': 'due-date-input' }
    },
    actionBar: {
      actions: ['clear', 'today']
    }
  }}
/>
```

**Verification**:

- Date picker appears in both create and edit modes
- Due date can be selected, cleared, and set to today
- Form submission includes due date data
- Invalid dates are handled gracefully
- Modal resets due date when closed/reopened

### Task 7: Update TodoItem to Display Due Date

**Status**: TODO
**Depends On**: [2, 4]
**Description**:
Modify TodoItem to display the due date and show visual indicators for overdue items.

**Code Snippets**:

```typescript
// src/components/TodoList/TodoItem.tsx
import { Chip, Box } from '@mui/material';
import { formatDueDate, isOverdue } from '../../utils/dateUtils';

// Add to JSX after description
{todo.dueDate && (
  <Box sx={{ mt: 1 }}>
    <Chip
      label={`Due: ${formatDueDate(todo.dueDate)}`}
      size="small"
      color={isOverdue(todo.dueDate, todo.completed) ? 'error' : 'default'}
      variant={isOverdue(todo.dueDate, todo.completed) ? 'filled' : 'outlined'}
      sx={{ fontSize: '0.75rem' }}
    />
  </Box>
)}
```

**Verification**:

- Due date displays correctly when present
- Overdue items show with error color/styling
- Completed items don't show as overdue
- Due date doesn't display when not set
- Formatting matches expected pattern (e.g., "Jan 1, 2024")

### Task 8: Update TodoModal Props Interface

**Status**: TODO
**Depends On**: [2]
**Description**:
Update the TodoModal props interface to include the dueDate in initialValues.

**Code Snippets**:

```typescript
// src/components/TodoModal/TodoModal.tsx
interface TodoModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit';
  initialValues?: {
    id: string;
    title: string;
    description: string;
    completed: boolean;
    dueDate?: string; // Add this line
  };
}
```

**Verification**:

- Interface includes dueDate field
- TypeScript compilation passes
- Edit mode receives and uses dueDate from initialValues

### Task 9: Implement Session Storage Support (If Not Present)

**Status**: TODO
**Depends On**: [2, 3]
**Description**:
Since the ticket mentions "If persistence is already implemented, persist due date to sessionStorage", and our analysis shows no current persistence, implement basic session storage for todos including due date support.

**Code Snippets**:

```typescript
// src/utils/sessionStorage.ts
import type { Todo } from '../types/Todo';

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

    return parsed.filter(isValidTodo);
  } catch (error) {
    console.warn('Failed to load todos from session storage:', error);
    return [];
  }
};

const isValidTodo = (item: any): item is Todo => {
  return (
    item &&
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.description === 'string' &&
    typeof item.completed === 'boolean' &&
    (!item.dueDate || typeof item.dueDate === 'string')
  );
};

// Update TodoContext.tsx to use storage
import { useEffect } from 'react';
import { saveTodos, loadTodos } from '../utils/sessionStorage';

// In TodoProvider component
const [todos, setTodos] = useState<Todo[]>(() => loadTodos());

// Add useEffect to save on changes
useEffect(() => {
  saveTodos(todos);
}, [todos]);
```

**Verification**:

- Todos persist across page refreshes
- Due dates are included in persisted data
- Invalid data is filtered out gracefully
- App works without session storage (incognito mode)

### Task 10: Update Unit Tests

**Status**: TODO
**Depends On**: [1, 2, 3, 4, 6, 7, 8]
**Description**:
Update existing tests and create new tests to cover due date functionality.

**Code Snippets**:

```typescript
// src/__tests__/TodoModal.test.tsx - Add due date tests
import { screen, fireEvent, waitFor } from '@testing-library/react';

test('allows setting due date when creating todo', async () => {
  // Test due date picker functionality
  const dueDateInput = screen.getByTestId('due-date-input');
  fireEvent.change(dueDateInput, { target: { value: '2024-12-25' } });

  const submitButton = screen.getByTestId('submit-button');
  fireEvent.click(submitButton);

  await waitFor(() => {
    expect(mockAddTodo).toHaveBeenCalledWith('Test Todo', 'Test Description', '2024-12-25');
  });
});

// src/__tests__/TodoItem.test.tsx - Add due date display tests
test('displays due date when present', () => {
  const todoWithDueDate = {
    ...mockTodo,
    dueDate: '2024-12-25'
  };

  render(<TodoItem todo={todoWithDueDate} onEditClick={mockOnEdit} />);

  expect(screen.getByText(/Due: Dec 25, 2024/)).toBeInTheDocument();
});

test('shows overdue styling for past due dates', () => {
  const overdueTodo = {
    ...mockTodo,
    dueDate: '2020-01-01',
    completed: false
  };

  render(<TodoItem todo={overdueTodo} onEditClick={mockOnEdit} />);

  const chip = screen.getByText(/Due: Jan 1, 2020/);
  expect(chip).toHaveClass('MuiChip-colorError');
});

// src/__tests__/dateUtils.test.ts - New test file
import { formatDueDate, isValidDueDate, isOverdue } from '../utils/dateUtils';

describe('dateUtils', () => {
  test('formatDueDate handles valid dates', () => {
    expect(formatDueDate('2024-12-25')).toBe('Dec 25, 2024');
  });

  test('formatDueDate handles invalid dates', () => {
    expect(formatDueDate('invalid')).toBe('');
    expect(formatDueDate('')).toBe('');
  });

  test('isOverdue identifies overdue items correctly', () => {
    expect(isOverdue('2020-01-01', false)).toBe(true);
    expect(isOverdue('2030-01-01', false)).toBe(false);
    expect(isOverdue('2020-01-01', true)).toBe(false); // completed items not overdue
  });
});
```

**Verification**:

- All existing tests continue to pass
- New tests cover due date functionality
- Tests cover edge cases (invalid dates, overdue detection)
- Test coverage maintains or improves from baseline

### Task 11: Update TodoContext Tests

**Status**: TODO
**Depends On**: [3, 10]
**Description**:
Update TodoContext tests to verify due date handling in addTodo and editTodo functions.

**Code Snippets**:

```typescript
// src/__tests__/TodoContext.test.tsx
test('addTodo includes due date when provided', () => {
  const { result } = renderHook(() => useTodo(), { wrapper: TodoProvider });

  act(() => {
    result.current.addTodo('Test Todo', 'Description', '2024-12-25');
  });

  expect(result.current.todos).toHaveLength(1);
  expect(result.current.todos[0].dueDate).toBe('2024-12-25');
});

test('addTodo works without due date', () => {
  const { result } = renderHook(() => useTodo(), { wrapper: TodoProvider });

  act(() => {
    result.current.addTodo('Test Todo', 'Description');
  });

  expect(result.current.todos).toHaveLength(1);
  expect(result.current.todos[0].dueDate).toBeUndefined();
});

test('editTodo can update due date', () => {
  const { result } = renderHook(() => useTodo(), { wrapper: TodoProvider });

  // Add a todo first
  act(() => {
    result.current.addTodo('Test Todo', 'Description');
  });

  const todoId = result.current.todos[0].id;

  // Edit to add due date
  act(() => {
    result.current.editTodo(todoId, { dueDate: '2024-12-25' });
  });

  expect(result.current.todos[0].dueDate).toBe('2024-12-25');
});
```

**Verification**:

- TodoContext tests pass with due date functionality
- Tests cover both with and without due date scenarios
- Edit functionality for due dates is properly tested

### Task 12: Handle Legacy Data Migration

**Status**: TODO
**Depends On**: [9]
**Description**:
Ensure that existing todos without due dates continue to work properly and that the application gracefully handles the absence of due date fields.

**Code Snippets**:

```typescript
// src/utils/sessionStorage.ts - Enhanced validation
const isValidTodo = (item: any): item is Todo => {
  return (
    item &&
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.description === 'string' &&
    typeof item.completed === 'boolean' &&
    // Due date is optional - can be undefined, null, or valid string
    (item.dueDate === undefined ||
      item.dueDate === null ||
      (typeof item.dueDate === 'string' && (item.dueDate === '' || isValidDueDate(item.dueDate))))
  );
};

// Sanitize loaded todos to ensure consistency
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
```

**Verification**:

- Existing todos without due dates load correctly
- Invalid due date values are sanitized to undefined
- Application doesn't crash with legacy data
- New due date functionality works alongside legacy todos

## Execution Guide

1. Pick the next task that is not in progress and has all dependencies marked as DONE.
   If multiple tasks are eligible, pick the first one in the list.

2. Execute the selected task:
   a. Set status to IN-PROGRESS
   b. Follow the task description
   c. Complete verification steps
   d. Set status to DONE when verified successfully

3. Continue to the next eligible task until all tasks are completed.

## Architecture/Design Overview

The implementation follows the existing application architecture:

1. **Data Model Extension**: Add optional `dueDate` field to Todo interface
2. **State Management**: Update TodoContext to handle due dates in CRUD operations
3. **UI Components**: Enhance TodoModal with date picker and TodoItem with due date display
4. **Utilities**: Create date formatting and validation utilities
5. **Persistence**: Extend session storage to handle due date field
6. **Testing**: Comprehensive test coverage for new functionality

## Data/Schema Changes and Migrations

- **Todo Interface**: Add `dueDate?: string` field
- **Session Storage**: Include due date in persisted data with backward compatibility
- **No breaking changes**: Existing todos without due dates continue to work

## API Contracts and External Integrations

- **Material-UI Date Pickers**: Integration with `@mui/x-date-pickers`
- **Date-fns**: For date formatting and validation
- **Session Storage**: Enhanced to persist due date information

## Feature Flags/Config Changes

No feature flags required. The due date field is optional and doesn't affect existing functionality.

## Tests (unit/integration/e2e) and Test Data

- **Unit Tests**: TodoContext, TodoModal, TodoItem, date utilities
- **Integration Tests**: Full create/edit/display flow with due dates
- **Test Data**: Include todos with and without due dates, overdue scenarios
- **Edge Cases**: Invalid dates, empty dates, legacy data compatibility

## Telemetry/Monitoring

- **Console Warnings**: For session storage errors and invalid date handling
- **Error Boundaries**: Existing error handling should catch date-related issues

## Risks, Edge Cases, Rollback

**Risks**:

- Date picker library compatibility issues
- Session storage quota exceeded
- Invalid date formats from user input

**Edge Cases**:

- Legacy todos without due dates
- Invalid date strings in storage
- Timezone differences (handled by client-side formatting)
- Browser without session storage support

**Rollback Plan**:

- Due date field is optional, can be hidden via CSS if needed
- Revert TodoContext changes to remove due date parameter
- Remove date picker dependencies if critical issues arise

## Acceptance Criteria Mapping to Tasks

| Acceptance Criteria                                                  | Mapped Tasks                                    |
| -------------------------------------------------------------------- | ----------------------------------------------- |
| User can optionally pick a due date when creating a todo             | Task 6 (TodoModal update)                       |
| Existing todos without due date remain unaffected                    | Task 12 (Legacy data handling)                  |
| Editing a todo shows current due date and allows change or removal   | Task 6, 8 (TodoModal props and functionality)   |
| Due date shows in todo item list                                     | Task 7 (TodoItem display)                       |
| Validation prevents submission of clearly invalid dates              | Task 4, 6 (Date utilities and modal validation) |
| If persistence already implemented, data persists after page refresh | Task 9 (Session storage implementation)         |
| Legacy stored data without dueDate still loads                       | Task 12 (Migration handling)                    |
| All unit tests pass and coverage ≥ existing baseline                 | Task 10, 11 (Test updates)                      |

## Non-goals Confirmation

The following items are explicitly out of scope and will not be implemented:

- Reminder notifications
- Calendar sync
- Automatic sorting by due date
- API/backend persistence
- Advanced date/time selection (time of day)
- Recurring due dates
- Due date templates or presets
