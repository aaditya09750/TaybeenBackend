# Contributing Guidelines

Thank you for contributing to the Taybeen Backend API! To maintain code quality, prevent regressions, and ensure a streamlined development lifecycle, please adhere to the following guidelines.

- **Lead Developer & Maintainer**: Aaditya Gunjal ([aadigunjal0975@gmail.com](mailto:aadigunjal0975@gmail.com))
- **Production API Base Endpoint**: <https://api.taybeen.com/api/v1>
- **Production Storefront**: <https://taybeen.com/>
- **Production Admin Portal**: <https://admin.taybeen.com/>

---

## 1. Development Environment Setup

For step-by-step guidance on setting up database services, env configurations, and mock datasets, see the [SETUP.md](docs/SETUP.md) guide.

1. **Verify Runtime**: Ensure your local workstation has Node.js (version 20.x LTS) and `pnpm` (version 10.30.0+) installed.
2. **Install Dependencies**:
   ```bash
   pnpm install
   ```
3. **Start Dev Server**:
   ```bash
   pnpm start:dev
   ```

---

## 2. Git & Branching Strategy

Follow a branch naming strategy structured by the type of workspace change:

| Prefix | Description | Example |
| :--- | :--- | :--- |
| `feat/` | Introducing new features or modular interfaces | `feat/google-oauth-integration` |
| `fix/` | Bug fixes or resolving issue tickets | `fix/razorpay-webhook-hmac` |
| `docs/` | Updates or additions to documentation | `docs/expand-api-reference` |
| `refactor/` | Non-functional cleanups or performance refactoring | `refactor/optimize-auth-guard` |
| `chore/` | Maintenance tasks (package upgrades, CI/CD tweaks) | `chore/upgrade-mongoose` |

---

## 3. Conventional Commits

We strictly enforce the [Conventional Commits](https://www.conventionalcommits.org/) specification for all project commits. All messages must be written in the imperative mood, formatted as follows:

```text
<type>(<scope>): <description>

[Optional body explaining context/rationale]
[Optional footer referencing issue trackers]
```

### Supported Commit Types:
- **`feat`**: A new feature implementation (e.g., `feat(auth): add token rotation`).
- **`fix`**: A bug fix or patch (e.g., `fix(order): restore inventory stock on cancel`).
- **`docs`**: Documentation adjustments (e.g., `docs(readme): update API paths`).
- **`style`**: Code formatting, syntax adjustments, missing semi-colons (no logical changes).
- **`refactor`**: Rewriting production code without logic or behavioral modification.
- **`test`**: Introducing new unit/integration tests or adjusting existing ones.
- **`chore`**: Maintenance, build configurations, dependencies updates, etc.

---

## 4. Code Quality & Pre-commit Pipelines

To guarantee consistency, all changes are linted, formatted, and type-checked before validation:

- **Prettier Format Check**: Verifies project alignment with styling rules.
  ```bash
  pnpm format:check
  ```
- **Prettier Code Formatter**: Applies formatting to files automatically.
  ```bash
  pnpm format
  ```
- **ESLint Validation**: Lints codebases for syntax issues and pattern consistency.
  ```bash
  pnpm lint
  ```
- **TypeScript Compilation Check**: Verifies codebase compiles successfully without types errors.
  ```bash
  pnpm typecheck
  ```
- **Unified Quality Pipeline**: Run the comprehensive check command to run linting, formatting, typechecking, and tests at once:
  ```bash
  pnpm check
  ```

---

## 5. Pull Request Guidelines

Before submitting a Pull Request (PR) for code review:

1. **Rebase**: Ensure your local branch is updated and rebased on top of the latest `main` branch.
2. **Local Verification**: Verify the unified pipeline passes successfully:
   ```bash
   pnpm check
   ```
3. **Clean Configurations**: Ensure no temporary test credentials, local `.env` variables, or mock secrets are left exposed within source files or configuration templates.
4. **Documentation**: Update the corresponding API documentation (`docs/API.md`) or architecture outlines (`ARCHITECTURE.md`) if introducing new route controllers or schema structures.

