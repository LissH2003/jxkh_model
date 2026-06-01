# AGENTS.md

## Project Background

This is a frontend-first web application. Frontend pages are mostly completed and currently use mock data. Later, the backend will connect to Teable API for real CRUD operations.

## Target Architecture

Frontend pages
→ frontend api/service layer
→ backend business API
→ Teable adapter layer
→ Teable API

The frontend must not call Teable API directly. Teable token, tableId, and field mapping must stay on the backend.

## Rules

1. Do not change UI behavior unless explicitly requested.
2. Do not let page components directly import mock data.
3. Extract data access into service/api modules first.
4. Keep frontend DTOs independent from Teable field names.
5. Backend APIs should be business-oriented, not raw Teable proxy APIs.
6. Use small, reviewable changes.
7. Each task should modify at most 3-5 files unless approved.
8. Before editing, explain the plan.
9. After editing, summarize changed files and verification steps.
10. If build/lint/typecheck commands are unavailable, say so clearly.