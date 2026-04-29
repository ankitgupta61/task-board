import { ThemeProvider } from "./context/ThemeContext";
import { UIProvider } from "./context/UIContext";
import { TaskProvider } from "./context/TaskContext";
import { FilterProvider } from "./context/FilterContext";
import { Header } from "./components/Layout/Header";
import { FilterBar } from "./components/Filters/FilterBar";
import { Board } from "./components/Board/Board";
import { TaskModal } from "./components/TaskModal/TaskModal";
import { ToastContainer } from "./components/UI/ToastContainer";
import { ErrorBoundary } from "./components/UI/ErrorBoundary";
import { useRealTimeSimulation } from "./hooks/useRealTimeSimulation";
import { useUndoRedoShortcuts } from "./hooks/useUndoRedoShortcuts";
import { mockTasks1000 } from "./utils/mockData";

function AppContent() {
  useRealTimeSimulation();
  useUndoRedoShortcuts();

  return (
    <div className="flex h-full flex-col overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <Header />
      <FilterBar />
      <main className="mx-auto min-h-0 w-full max-w-screen-2xl flex-1 overflow-hidden px-4 py-6 sm:px-6">
        <ErrorBoundary>
          <Board />
        </ErrorBoundary>
      </main>
      <TaskModal />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <UIProvider>
        <TaskProvider initialTasks={mockTasks1000}>
          <FilterProvider>
            <AppContent />
          </FilterProvider>
        </TaskProvider>
      </UIProvider>
    </ThemeProvider>
  );
}
