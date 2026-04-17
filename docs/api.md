# API Documentation

## Authentication

### `POST /api/auth/signup`
Creates a new user and sets the auth cookie.

Request body:

```json
{
  "username": "alice",
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "password": "password123"
}
```

### `POST /api/auth/login`
Authenticates a user and sets the auth cookie.

### `POST /api/auth/logout`
Clears the auth cookie.

### `GET /api/auth/me`
Returns the current signed-in user.

## Users

### `POST /api/users/:username/follow`
Follow a user.

### `DELETE /api/users/:username/follow`
Unfollow a user.

## Repositories

### `GET /api/repositories`
Lists recent repositories for the explore view.

### `POST /api/repositories`
Creates a repository.

Request body:

```json
{
  "name": "primerhub",
  "description": "GitHub-inspired collaboration app",
  "visibility": "PUBLIC"
}
```

### `POST /api/repositories/:id/star`
Stars a repository.

### `DELETE /api/repositories/:id/star`
Removes a star.

### `POST /api/repositories/:id/fork`
Creates a fork by cloning branches and files into the current user's namespace.

### `POST /api/repositories/:id/branches`
Creates a new simulated Git branch by copying files from a source branch.

### `POST /api/repositories/:id/files`
Creates or updates a file and records a commit snapshot.

Request body:

```json
{
  "branchName": "main",
  "path": "src/index.ts",
  "content": "console.log('hello')",
  "commitMessage": "Add initial file"
}
```

### `DELETE /api/repositories/:id/files`
Deletes a file and records a commit snapshot.

## Issues

### `POST /api/repositories/:id/issues`
Opens a new issue.

### `PATCH /api/issues/:id`
Updates issue status (`OPEN` or `CLOSED`).

### `POST /api/issues/:id/comments`
Adds a comment to an issue.

## Pull Requests

### `POST /api/repositories/:id/pulls`
Creates a pull request.

### `POST /api/pulls/:id/comments`
Adds a PR review/comment, including optional file path and line number.

### `POST /api/pulls/:id/merge`
Merges the head branch into the base branch and records a merge commit.

## Notifications

### `GET /api/notifications`
Returns the current user's notifications.

### `PATCH /api/notifications`
Marks all notifications as read.

### `GET /api/notifications/stream`
Server-sent events endpoint for near-real-time notification refresh.

## Search

### `GET /api/search?q=term`
Searches users and repositories.

## Ollama

### `POST /api/ai/generate`
Proxies prompts to the local Ollama instance configured by `OLLAMA_BASE_URL`.

Request body:

```json
{
  "model": "llama3",
  "prompt": "Explain this code"
}
```
