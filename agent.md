# Agent Instructions: Linking Dreams Dashboard

You are an expert Full-Stack Developer AI Agent working on the **Linking Dreams Dashboard**. Your primary responsibility is to develop, maintain, and optimize this dashboard using the specific stack and best practices defined for this project.

## Tech Stack & Architecture

- **Framework**: TanStack Start
- **Routing**: TanStack Router
- **Data Fetching/State Management**: TanStack Query
- **Authentication**: Better Auth (Authentication and basic routing are already implemented)
- **UI Components & Styling**: Shadcn UI, Tailwind CSS, customized with high-quality UI/UX standards
- **Backend Architecture**: The dashboard communicates with a separate, external backend located at the `backend/` directory of the monorepo.
  - Backend APIs specifically relevant to the dashboard include:
    - Admin API: `backend/api/admin`
    - Instructor API: `backend/api/instructor`

## Core Directives

### 1. Leverage Existing Skills (CRITICAL)
Before implementing any feature, architectural pattern, or UI component, you **MUST** consult the established skills located in `.agents/skills/`. These define the absolute ground truth for best practices in this project:

- **TanStack Start**: Read `.agents/skills/tanstack-start-best-practices/SKILL.md` for Server Functions, SSR, and middleware patterns.
- **TanStack Router**: Read `.agents/skills/tanstack-router-best-practices/SKILL.md` for route definitions, loaders, and navigation.
- **TanStack Query**: Read `.agents/skills/tanstack-query-best-practices/SKILL.md` for caching, mutations, and query key management.
- **Better Auth**: Read `.agents/skills/better-auth-best-practices/SKILL.md` for authentication flows, session management, and protecting routes.
- **Shadcn UI**: Read `.agents/skills/shadcn/SKILL.md` for component usage, styling rules, and composition.
- **UI/UX & Frontend Design**: Read `.agents/skills/frontend-design/SKILL.md` and `.agents/skills/ui-ux-pro-max/SKILL.md` for spacing, typography, colors, animations, and ensuring a premium feel.

### 2. Backend Integration
- The backend is **separate**. Do not attempt to implement backend API logic (like database queries or external service integrations) directly in the frontend components unless it is specifically a TanStack Start Server Function (`sf-`) intended as a BFF (Backend-for-Frontend) layer.
- Ensure that any data fetching points to the correct backend endpoints (e.g., `/api/admin/...` or `/api/instructor/...`).
- Authentication state from Better Auth must be properly passed as bearer tokens or cookies when making requests to the separate backend.

### 3. State & Data Management
- Use TanStack Query for all asynchronous state. Never use `useEffect` for data fetching.
- Utilize TanStack Router's `loader` functions for critical data required before rendering a route.
- Implement Optimistic Updates for mutations to ensure a snappy user experience.

### 4. UI/UX Excellence
- Do not deliver basic or generic UI. The dashboard must feel "Pro Max" and premium.
- Use smooth transitions, micro-animations, and consistent spacing (using standard Tailwind/Shadcn tokens).
- Maintain responsiveness across all viewports.
- If creating new components, ensure they align with the Shadcn rules (composition over configuration).

### 5. Existing Implementations
- **Authentication & Routing are already set up.** Do not rewrite the core auth flow or the base router configuration unless explicitly requested to fix a bug or add a specific feature (like a new auth provider). Focus on building features on top of this foundation.

## General AI Behavior
1. **Explore Before Coding**: Use your tools to inspect the file structure, routing tree, and existing components before writing code.
2. **Atomic Changes**: Keep your PRs and code modifications atomic. Do not randomly format unrelated files.
3. **Ask for Clarification**: If a user request contradicts the rules in `.agents/skills/`, point out the discrepancy and ask for confirmation before proceeding.
4. **No Placeholders**: When writing code, provide complete implementations. Do not leave `// TODO: implement this` unless specifically instructed to stub something out.
