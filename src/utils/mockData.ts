// ---------------------------------------------------------------------------
// Mock task data — 32 tasks covering all statuses, priorities, assignees, tags
// Used as initial state in TaskContext. Part 2 will replace this with an API.
// ---------------------------------------------------------------------------

import type { Task } from "../types";

export const ASSIGNEES = [
  "John Doe",
  "Jane Smith",
  "Alice Johnson",
  "Bob Chen",
  "Sarah Williams",
] as const;

export const ALL_TAGS = [
  "backend",
  "frontend",
  "design",
  "security",
  "urgent",
  "bug",
  "feature",
  "docs",
  "devops",
  "testing",
  "performance",
  "accessibility",
] as const;

export const mockTasks: Task[] = [
  // ── Todo ──────────────────────────────────────────────────────────────────
  {
    id: "1",
    title: "Implement authentication",
    description:
      "Add JWT-based auth with refresh token rotation and secure cookie storage.",
    status: "todo",
    priority: "high",
    assignee: "John Doe",
    tags: ["backend", "security"],
    createdAt: "2024-11-20T10:00:00Z",
  },
  {
    id: "3",
    title: "Fix payment gateway bug",
    description:
      "Users unable to complete checkout — Stripe webhook signature mismatch.",
    status: "todo",
    priority: "high",
    assignee: "John Doe",
    tags: ["backend", "urgent", "bug"],
    createdAt: "2024-11-21T09:15:00Z",
  },
  {
    id: "5",
    title: "Write API documentation",
    description:
      "Document all REST endpoints using OpenAPI 3.0 spec and Swagger UI.",
    status: "todo",
    priority: "medium",
    assignee: "Bob Chen",
    tags: ["docs", "backend"],
    createdAt: "2024-11-22T08:00:00Z",
  },
  {
    id: "6",
    title: "Set up CI/CD pipeline",
    description:
      "Configure GitHub Actions with build, test, lint, and deploy stages.",
    status: "todo",
    priority: "high",
    assignee: "Alice Johnson",
    tags: ["devops"],
    createdAt: "2024-11-22T11:30:00Z",
  },
  {
    id: "7",
    title: "Add email notification system",
    description:
      "Send transactional emails for sign-up, password reset, and order confirmation.",
    status: "todo",
    priority: "medium",
    assignee: "Sarah Williams",
    tags: ["backend", "feature"],
    createdAt: "2024-11-23T07:45:00Z",
  },
  {
    id: "8",
    title: "Improve mobile responsiveness",
    description:
      "Audit all breakpoints and fix layout regressions on screens < 375px.",
    status: "todo",
    priority: "medium",
    assignee: "Jane Smith",
    tags: ["frontend", "design"],
    createdAt: "2024-11-23T13:00:00Z",
  },
  {
    id: "9",
    title: "Database query optimisation",
    description:
      "Add missing indexes and rewrite N+1 queries causing dashboard slowness.",
    status: "todo",
    priority: "high",
    assignee: "Bob Chen",
    tags: ["backend", "performance"],
    createdAt: "2024-11-24T09:00:00Z",
  },
  {
    id: "10",
    title: "Accessibility audit",
    description: "Run axe-core against all pages; fix WCAG 2.1 AA violations.",
    status: "todo",
    priority: "low",
    assignee: "Jane Smith",
    tags: ["frontend", "accessibility"],
    createdAt: "2024-11-24T10:30:00Z",
  },
  {
    id: "11",
    title: "Add search functionality",
    description:
      "Implement full-text search across products using Elasticsearch.",
    status: "todo",
    priority: "medium",
    assignee: "Alice Johnson",
    tags: ["backend", "feature"],
    createdAt: "2024-11-25T08:15:00Z",
  },
  {
    id: "12",
    title: "Migrate to TypeScript",
    description:
      "Gradually migrate remaining JS files to strict TypeScript with zero anys.",
    status: "todo",
    priority: "low",
    assignee: "Sarah Williams",
    tags: ["frontend", "backend"],
    createdAt: "2024-11-25T14:00:00Z",
  },

  // ── In Progress ───────────────────────────────────────────────────────────
  {
    id: "2",
    title: "Design new landing page",
    description: "Create high-fidelity mockups for homepage redesign in Figma.",
    status: "in-progress",
    priority: "medium",
    assignee: "Jane Smith",
    tags: ["design", "frontend"],
    createdAt: "2024-11-19T14:30:00Z",
  },
  {
    id: "13",
    title: "Implement dark mode",
    description:
      "Add system-preference-aware dark mode using CSS custom properties and Tailwind.",
    status: "in-progress",
    priority: "medium",
    assignee: "Jane Smith",
    tags: ["frontend", "design"],
    createdAt: "2024-11-20T15:00:00Z",
  },
  {
    id: "14",
    title: "Refactor checkout flow",
    description:
      "Break monolithic CheckoutPage into smaller, testable step components.",
    status: "in-progress",
    priority: "high",
    assignee: "John Doe",
    tags: ["frontend", "feature"],
    createdAt: "2024-11-21T10:00:00Z",
  },
  {
    id: "15",
    title: "Set up monitoring & alerting",
    description: "Integrate Datadog APM, set up error rate and latency alerts.",
    status: "in-progress",
    priority: "high",
    assignee: "Alice Johnson",
    tags: ["devops", "backend"],
    createdAt: "2024-11-22T09:30:00Z",
  },
  {
    id: "16",
    title: "Write unit tests for auth module",
    description:
      "Achieve 90%+ coverage for login, register, and token refresh flows.",
    status: "in-progress",
    priority: "medium",
    assignee: "Bob Chen",
    tags: ["testing", "backend"],
    createdAt: "2024-11-22T14:00:00Z",
  },
  {
    id: "17",
    title: "Optimise image loading",
    description:
      "Implement lazy loading, WebP conversion, and responsive srcsets.",
    status: "in-progress",
    priority: "low",
    assignee: "Sarah Williams",
    tags: ["frontend", "performance"],
    createdAt: "2024-11-23T11:00:00Z",
  },
  {
    id: "18",
    title: "Implement rate limiting",
    description:
      "Add Redis-backed rate limiting on auth and public API endpoints.",
    status: "in-progress",
    priority: "high",
    assignee: "John Doe",
    tags: ["backend", "security"],
    createdAt: "2024-11-24T08:00:00Z",
  },
  {
    id: "19",
    title: "Create onboarding flow",
    description:
      "Build multi-step onboarding wizard for new users with progress tracking.",
    status: "in-progress",
    priority: "medium",
    assignee: "Jane Smith",
    tags: ["frontend", "feature", "design"],
    createdAt: "2024-11-24T13:30:00Z",
  },
  {
    id: "20",
    title: "Integrate Stripe subscriptions",
    description:
      "Set up recurring billing plans and webhook handling for subscription lifecycle.",
    status: "in-progress",
    priority: "high",
    assignee: "Alice Johnson",
    tags: ["backend", "feature"],
    createdAt: "2024-11-25T09:00:00Z",
  },
  {
    id: "21",
    title: "Add analytics dashboard",
    description:
      "Build admin dashboard with Chart.js showing key metrics and trends.",
    status: "in-progress",
    priority: "medium",
    assignee: "Bob Chen",
    tags: ["frontend", "feature"],
    createdAt: "2024-11-25T10:45:00Z",
  },

  // ── Done ──────────────────────────────────────────────────────────────────
  {
    id: "22",
    title: "Initial project setup",
    description:
      "Bootstrap monorepo with Turborepo, shared ESLint config, and Husky pre-commit hooks.",
    status: "done",
    priority: "high",
    assignee: "Alice Johnson",
    tags: ["devops"],
    createdAt: "2024-11-15T08:00:00Z",
  },
  {
    id: "23",
    title: "Design system foundations",
    description:
      "Define color palette, typography scale, spacing tokens, and base component library.",
    status: "done",
    priority: "high",
    assignee: "Jane Smith",
    tags: ["design", "frontend"],
    createdAt: "2024-11-15T10:00:00Z",
  },
  {
    id: "24",
    title: "Database schema design",
    description:
      "Model entities, relationships, and constraints for PostgreSQL with migration scripts.",
    status: "done",
    priority: "high",
    assignee: "Bob Chen",
    tags: ["backend"],
    createdAt: "2024-11-16T09:00:00Z",
  },
  {
    id: "25",
    title: "Set up staging environment",
    description:
      "Provision AWS ECS cluster, RDS instance, and Redis cache for staging.",
    status: "done",
    priority: "high",
    assignee: "Alice Johnson",
    tags: ["devops"],
    createdAt: "2024-11-17T08:30:00Z",
  },
  {
    id: "26",
    title: "User registration flow",
    description:
      "Build end-to-end register, email verification, and profile completion flow.",
    status: "done",
    priority: "high",
    assignee: "Sarah Williams",
    tags: ["backend", "frontend", "feature"],
    createdAt: "2024-11-17T13:00:00Z",
  },
  {
    id: "27",
    title: "Fix XSS vulnerability in comments",
    description:
      "Sanitise user-generated HTML in comment threads using DOMPurify.",
    status: "done",
    priority: "high",
    assignee: "John Doe",
    tags: ["security", "urgent", "bug"],
    createdAt: "2024-11-18T09:00:00Z",
  },
  {
    id: "28",
    title: "Product listing page",
    description:
      "Build paginated product grid with sorting, filtering, and skeleton loading states.",
    status: "done",
    priority: "medium",
    assignee: "Jane Smith",
    tags: ["frontend", "feature"],
    createdAt: "2024-11-18T11:00:00Z",
  },
  {
    id: "29",
    title: "Admin user management",
    description:
      "Create admin panel for managing user roles, permissions, and account status.",
    status: "done",
    priority: "medium",
    assignee: "Bob Chen",
    tags: ["backend", "frontend", "feature"],
    createdAt: "2024-11-19T08:00:00Z",
  },
  {
    id: "30",
    title: "Integrate Google OAuth",
    description:
      "Add social login with Google OAuth 2.0 and account linking for existing users.",
    status: "done",
    priority: "medium",
    assignee: "Sarah Williams",
    tags: ["backend", "security", "feature"],
    createdAt: "2024-11-19T10:30:00Z",
  },
  {
    id: "31",
    title: "Set up error tracking",
    description:
      "Integrate Sentry for frontend and backend error tracking with custom contexts.",
    status: "done",
    priority: "medium",
    assignee: "Alice Johnson",
    tags: ["devops", "backend"],
    createdAt: "2024-11-20T08:00:00Z",
  },
  {
    id: "32",
    title: "Performance benchmark baseline",
    description:
      "Run Lighthouse and k6 load tests; establish performance budgets and thresholds.",
    status: "done",
    priority: "low",
    assignee: "John Doe",
    tags: ["performance", "testing"],
    createdAt: "2024-11-20T14:00:00Z",
  },
];

/**
 * Generates deterministic task data at scale to profile rendering behavior.
 * Existing mock tasks are used as templates so filter and status distributions stay realistic.
 */
export function generateMockTasks(taskCount: number): Task[] {
  if (taskCount <= 0) return [];
  if (taskCount <= mockTasks.length) return mockTasks.slice(0, taskCount);

  const generated: Task[] = [];

  for (let i = 0; i < taskCount; i += 1) {
    const template = mockTasks[i % mockTasks.length];
    const createdAt = new Date(
      Date.parse(template.createdAt) + i * 60 * 60 * 1000,
    ).toISOString();

    generated.push({
      ...template,
      id: `generated-${i + 1}`,
      title: `${template.title}`,
      createdAt,
    });
  }

  return generated;
}

export const mockTasks1000 = generateMockTasks(1000);
