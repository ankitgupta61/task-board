# TaskBoard

Real-time collaborative task management board built for the TRI-CCON assignment.

This repository currently implements:

- Part 1: Core functionality
- Part 2: Advanced features
- Part 3 Option A: Undo/Redo state history

The goal of this README is to let any reviewer quickly understand what the app does, how it is built, what assumptions were made, and how quality is validated.

---

## Table of Contents

1. [What This App Does](#what-this-app-does)
2. [Assignment Coverage](#assignment-coverage)
3. [Key Functional Flows](#key-functional-flows)
4. [Tech Stack](#tech-stack)
5. [Architecture and Decisions](#architecture-and-decisions)
6. [Testing (Jest)](#testing-jest)
7. [CI/CD Pipeline](#cicd-pipeline)
8. [Project Structure](#project-structure)
9. [Assumptions and Deviations from Assignment](#assumptions-and-deviations-from-assignment)
10. [Local Setup and Commands](#local-setup-and-commands)

---

## What This App Does

TaskBoard is a Kanban-style task board with three columns: Todo, In Progress, and Done.

Users can:

- Create tasks through a modal form.
- Edit tasks directly from task cards.
- Drag and drop tasks across columns (and reorder within a column).
- Use drag and drop on mobile view as well (touch-friendly interactions).
- View the board as a consistent 3-column layout across devices.
- Filter by assignee and priority.
- Search across title, description, and tags.
- See external simulated updates and conflict notifications.
- Resolve edit conflicts with keep-mine or take-theirs decisions.
- Undo and redo task changes with buttons or keyboard shortcuts.

The app is optimized to handle 1000+ tasks smoothly using list virtualization and memoized computations.

---

## Assignment Coverage

### Part 1: Core Functionality (Implemented)

- Task list cards display title, description, status, priority, assignee, tags, and created date.
- 3-column board: Todo, In Progress, Done.
- Drag and drop across columns and within columns (desktop + mobile).
- Task creation modal with required fields validation.
- Basic filtering by assignee, by priority, and text search.

### Part 2: Advanced Features (Implemented)

- Optimistic status updates for move/reorder actions.
- Simulated API delay and failure for move actions.
- Rollback on failed move with error toast.
- Pending/loading visual state on tasks while async actions are running.
- Real-time simulation every 10-15 seconds with random external task updates.
- Toast notifications when external updates happen.
- Conflict detection when the currently edited task is changed externally.
- Reconciliation strategy through conflict UI (Keep Mine / Take Theirs).
- Performance optimization for 1000+ tasks with virtualization and memoization.

### Part 3 Option A: Advanced State Management (Implemented)

- Full undo/redo history stack with max depth 50.
- Tracks all task mutations (create, update, move/reorder, delete).
- Keyboard shortcuts:
  - Undo: Ctrl/Cmd+Z
  - Redo: Ctrl/Cmd+Shift+Z
- Shortcut handling is disabled while typing in input/textarea/select/contenteditable.
- UI shows upcoming undo/redo action labels.
- Works with optimistic updates and rollback logic.

---

## Key Functional Flows

### 1) Create Task

- Open modal from header action.
- Required fields: title, description, assignee.
- Optional fields: priority, status, tags.
- Defaults on new task:
  - Priority: `medium`
  - Status: `todo`
- Tags can be added by typing and pressing Enter or comma.
- New task is appended to the end of its target column (insertion order, no auto-sorting).

### 2) Move / Reorder Task

- Drag a task card.
- UI updates optimistically.
- Task gets `isPending` state until API simulation resolves.
- On failure, task position/status is rolled back and an error toast is shown.

### 3) Real-Time External Updates

- Hook schedules recurring updates every 10-15 seconds.
- A random non-pending task is updated as if changed by another user.
- Toast notification informs the user of external update.

### 4) Conflict Handling While Editing

- If edited task is externally updated, conflict modal appears.
- User can choose:
  - Keep Mine
  - Take Theirs
- Chosen resolution updates task state and clears external-update marker.

### 5) Undo / Redo

- Every mutating user action adds a history entry.
- Undo restores previous snapshot.
- Redo reapplies snapshot from future stack.
- New mutation clears redo stack.

---

## Tech Stack

### Core

- React 19 (meets assignment requirement of React 18+)
- TypeScript (strict)
- Vite

### UI and Styling

- Tailwind CSS v4
- clsx + tailwind-merge
- lucide-react (icons)

### Drag and Performance

- @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities
- @tanstack/react-virtual (column task virtualization)

### State and App Patterns

- React Context + useReducer (Task, Filter, UI, Theme contexts)
- Custom hooks for reusable domain logic

### Testing

- Jest
- ts-jest
- @testing-library/react
- @testing-library/jest-dom
- @testing-library/user-event

### Quality Tooling

- ESLint
- TypeScript typecheck via `tsc -b`

---

## Architecture and Decisions

### State split by concern

- `TaskContext`: task entities + undo/redo history + reducer actions.
- `FilterContext`: search/assignee/priority filters.
- `UIContext`: modal and toast state.
- `ThemeContext`: dark/light preference with persistence.

This separation reduces unnecessary re-renders and keeps logic focused.

### Undo/Redo via history snapshots

- Mutations push previous snapshot into `past`.
- History depth capped at 50.
- `future` stack supports redo.

This design satisfied Part 3 Option A with minimal complexity.

### Performance strategy for 1000+ tasks

- Virtualized rendering in each column.
- Memoized filter pipeline and status grouping.
- Memoized maps/sets in drag handlers.
- Memoized provider values to reduce render propagation.

### Service abstraction for async behavior

All task async interactions go through `taskService.ts`, allowing failure/delay simulation without coupling UI components to transport logic.

---

## Testing (Jest)

### Current test status

- 8 test suites
- 32 tests
- All passing in CI mode

### Test coverage focus

- Filtering utility behavior
- Real-time update utilities
- Task service async behavior
- Task form validation and interactions
- Task modal conflict and editing flow
- Task card render and interaction behavior
- `useTasks` business logic
- Undo/redo shortcut behavior

### Commands

```bash
npm run test
npm run test:watch
npm run test:ci
npm run coverage
```

Note: tests run with `ts-jest` using a dedicated `tsconfig.test.json` to ensure stable TypeScript/Jest interoperability.

---

## CI/CD Pipeline

GitLab CI is configured in `.gitlab-ci.yml` with 3 stages:

1. `quality`
2. `build`
3. `deploy`

### Quality stage jobs

- `lint`: runs ESLint
- `typecheck`: runs TypeScript project build checks
- `test`: runs Jest in CI mode

### Build stage job

- `build`: creates production build
- Moves `dist` to `public` so it can be published by Pages job
- Uploads `public` as artifact

### Deploy stage job

- `pages`: publishes `public` artifact to GitLab Pages

This ensures every change is linted, type-checked, tested, and build-verified before deployment.

---

## Project Structure

```text
task-board/
|-- src/
|   |-- components/
|   |   |-- Board/          Board, Column, TaskCard (DnD + virtualization UI)
|   |   |-- Filters/        FilterBar
|   |   |-- Layout/         Header, ThemeToggle, UndoRedoBar
|   |   |-- TaskModal/      TaskModal, TaskForm (create/edit/conflict flows)
|   |   +-- UI/             Button, Badge, Modal, ToastContainer, ErrorBoundary
|   |
|   |-- context/            Task, Filter, Theme, UI providers and reducers
|   |-- hooks/              useTasks, useDragDrop, useRealTimeSimulation, shortcuts
|   |-- services/           taskService async simulation layer
|   |-- utils/              mock data, filtering, realtime helpers, task helpers
|   |-- types/              domain and state TypeScript definitions
|   |-- App.tsx             provider composition and app shell
|   +-- main.tsx            React entrypoint
|
|-- jest.config.cjs         Jest config
|-- tsconfig.test.json      test-only TS compiler config
|-- .gitlab-ci.yml          CI/CD pipeline
|-- vite.config.ts          Vite config
+-- package.json            scripts and dependencies
```

---

## Assumptions and Deviations from Assignment

### Assumptions made

- Default task priority is `medium`.
- Default task status is `todo`.
- Data is in-memory (no backend persistence).
- Assignee list is fixed mock data.
- Column order is fixed (Todo -> In Progress -> Done).
- History depth is capped at 50 actions.
- New tasks maintain insertion order (appear at column end, not sorted by date or priority).

### Deviations or implementation choices

- Assignment starter suggests 20-30 tasks for testing; app uses 1000 seeded tasks by default to validate performance objectives.
- Assignment requires 2-second delay and 10% failure for optimistic flow; this is applied to move operations, while other operations may use delay-only or immediate resolve depending on UX need.
- Conflict handling in this implementation provides Keep Mine / Take Theirs resolution, which covers practical reconciliation for this assignment scope.
- To keep interaction parity, board layout remains three columns on all devices; smaller screens use horizontal scrolling/snap instead of collapsing to one column.
- README and architecture intentionally go beyond minimum requirements to make review and extension easier.

---

## Local Setup and Commands

### Prerequisites

- Node.js 18+
- npm 9+

### Install and run

```bash
npm install
npm run dev
```

App runs at `http://localhost:5173`.

### Useful scripts

```bash
npm run dev
npm run build
npm run preview
npm run lint
npm run typecheck
npm run test
npm run test:ci
npm run coverage
```

---

Built for the TRI-CCON assignment. AI-assisted coding tools were used during development, and implementation decisions are documented for transparent review.
