# Contributing

## Setup
```bash
npm install
npm run dev
```

## Workflow
1. Branch from `main` using `feat/<topic>`, `fix/<topic>`, `chore/<topic>`, `docs/<topic>`, `test/<topic>` or `ci/<topic>`.
2. Keep commits small and use [Conventional Commits](https://www.conventionalcommits.org/)
   (`feat:`, `fix:`, `docs:`, `test:`, `chore:`, `ci:`).
3. Run the checks before pushing:
```bash
npm run lint
npm test
npm run build
```
4. Open a pull request into `main` using the template. CI must pass and review comments (including CodeRabbit's) should be addressed before merging.

## Tests
- Tests use Vitest with Testing Library and run with `npm test` (`npm run test:watch` while developing).
- `src/App.test.tsx` covers the timer using fake timers: formatting, start, pause, reset, the focus/break cycle and the session counter.
- Add or update a test for any behaviour you change. CI runs lint, tests and build on every pull request.

## Security
Never commit `.env*` files, credentials or database dumps. Report vulnerabilities privately rather than in a public issue.
