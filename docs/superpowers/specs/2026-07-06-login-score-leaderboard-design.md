# Login-Score-Leaderboard Closed Loop Design

## Goal

Deliver a near-shippable closed loop for the primary gameplay path:

1. User logs in from the mini program home page
2. User starts a game session
3. User finishes a run and submits score data
4. User sees the updated leaderboard with their real result

This work must improve backend API stability, mini program integration quality, automated verification, and operator-facing documentation together. The acceptance bar is not "demo works once". The bar is a repeatable, testable local workflow.

## Scope

### In Scope

- Stabilize the login, submit-score, and leaderboard API contract
- Fix the mini program client so it uses those contracts consistently
- Remove fake-success fallbacks from the leaderboard path
- Make the Express app testable without binding a port during import
- Add automated tests covering the main success and failure paths
- Update local setup and verification docs for this closed loop

### Out of Scope

- Friends, battles, shop, or check-in flows
- Real-time multiplayer or WebSocket features
- Redesign of the game rules, level system, or achievement model
- Production deployment automation beyond documenting the current manual path

## Current Problems

### Contract Drift

- `minigame/pages/index/index.js` sends `userInfo` with login, but `minigame/utils/api.js` only posts `{ code }`
- Backend fields mix `avatar_url` and `avatarUrl`
- Leaderboard uses real backend data on success and fabricated sample data on failure, which hides integration problems instead of surfacing them

### Verification Gaps

- `server/app.js` calls `listen()` directly, making the module harder to reuse in tests
- Current API tests cover only health check, login missing-code, and public leaderboard
- The closed loop has no automated proof that a submitted score changes what users see later

### Data Integrity Risks

- Submit-score currently accepts unvalidated values
- Leaderboard SQL interpolates `limit` directly after parsing instead of using a bound placeholder
- The closed loop does not define one normalized response shape that both backend and mini program treat as authoritative

## Recommended Approach

Use a test-closed-loop-first implementation:

- Treat `login -> submit-score -> leaderboard` as the only required acceptance path
- Tighten the backend contract first enough to make it deterministic
- Wire the mini program directly to those responses without silent fallback data
- Prove the path with API tests and a documented manual mini program verification flow

This is preferred over a backend-only or frontend-only sequence because the current repository already has partial implementations on both sides. The highest risk is mismatch, not total absence.

## Architecture

### Backend Structure

- Keep route responsibilities in `server/routes/`
- Keep persistence logic in `server/models/`
- Split app construction from process startup:
  - `server/app.js` exports the Express app only
  - a small startup entry binds `listen()` for runtime execution

This keeps runtime behavior unchanged for operators while making integration tests simpler and more reliable.

### Frontend Structure

- Keep API transport in `minigame/utils/api.js`
- Keep page orchestration in:
  - `minigame/pages/index/index.js`
  - `minigame/pages/play/play.js`
  - `minigame/pages/leaderboard/leaderboard.js`
- Do not add a new state library; continue to use `app.globalData` plus page-local state

This matches the existing codebase and avoids introducing an unrelated architectural migration.

## API Contract

### POST `/api/auth/login`

Request:

```json
{
  "code": "wechat-login-code",
  "userInfo": {
    "nickName": "Player",
    "avatarUrl": "https://example.com/avatar.png"
  }
}
```

Rules:

- `code` is required
- `userInfo` is optional
- In development mode, the backend may keep using the test-openid shortcut, but it must still consume `userInfo` when provided

Success response:

```json
{
  "token": "jwt-token",
  "user": {
    "id": 1,
    "nickname": "Player",
    "avatarUrl": "https://example.com/avatar.png",
    "userCode": "ABCD1234",
    "score": 120,
    "coins": 30,
    "diamonds": 2,
    "level": 1,
    "theme": "blue",
    "createdAt": "2026-07-06T00:00:00.000Z"
  }
}
```

### POST `/api/game/submit-score`

Request:

```json
{
  "score": 120,
  "gameTime": 73,
  "coins": 12
}
```

Rules:

- Requires bearer token
- `score` must be a non-negative integer
- `gameTime` must be a non-negative integer
- `coins` must be a non-negative integer

Success response:

```json
{
  "success": true,
  "user": {
    "id": 1,
    "nickname": "Player",
    "avatarUrl": "https://example.com/avatar.png",
    "userCode": "ABCD1234",
    "score": 120,
    "coins": 42,
    "diamonds": 2,
    "level": 1,
    "theme": "blue",
    "createdAt": "2026-07-06T00:00:00.000Z",
    "gameCount": 3
  },
  "summary": {
    "submittedScore": 120,
    "isNewHighScore": true,
    "coinsEarned": 12
  },
  "unlockedAchievements": []
}
```

### GET `/api/user/leaderboard`

Query:

- `limit` optional, defaults to `10`
- Valid range should be bounded to avoid abuse in the mini program flow

Success response:

```json
[
  {
    "id": 1,
    "nickname": "Player",
    "avatarUrl": "https://example.com/avatar.png",
    "score": 120
  }
]
```

Normalization rule:

- Backend may read snake_case database fields internally, but outward API responses for this closed loop must consistently emit `avatarUrl`

## Data Flow

### Login Flow

1. Home page triggers `wx.login`
2. Home page collects profile info when allowed
3. API client sends both `code` and optional `userInfo`
4. Backend returns normalized `user`
5. Client stores `token` in storage and mirrors `user` into `app.globalData.userInfo`

### Score Submission Flow

1. Play page ends a run
2. Play page submits `score`, `gameTime`, and `coins`, where `coins` is sourced from the page's collected-coin counter
3. Backend writes a `game_scores` row
4. Backend updates the user high score and coin balance
5. Backend computes `gameCount` and achievement unlocks
6. Backend returns normalized `user` plus `summary`
7. Play page updates `app.globalData.userInfo`
8. User can navigate to leaderboard and see the updated ranking

### Leaderboard Flow

1. Leaderboard page requests public leaderboard data
2. Backend returns normalized rows sorted by score descending
3. Client computes current-user rank from real data only
4. On request failure, client surfaces an explicit error state instead of substituting fabricated rankings

## Error Handling

### Backend

- Return `400` for validation failures
- Return `401` for missing or invalid token
- Return `500` only for unexpected server or persistence failures
- Keep error payloads small and explicit: `{ "error": "..." }`

### Frontend

- Login failure shows an actionable toast and keeps the user on the home page
- Score submission failure shows a visible error state and does not silently discard the run
- Leaderboard failure shows an empty/error state with retry, not fake sample data
- Token expiry clears local session via the existing logout path

## Testing Strategy

### Automated API Tests

Add or expand tests for:

- `POST /api/auth/login`
  - missing code returns `400`
  - valid development login returns `200`, `token`, and normalized `user`
- `POST /api/game/submit-score`
  - missing token returns `401`
  - invalid payload returns `400`
  - valid payload returns `200` and updated user summary
- `GET /api/user/leaderboard`
  - public request returns normalized rows
  - returned data reflects submitted score ordering

Implementation note:

- Tests should avoid depending on a live `listen()` side effect
- If the current test environment cannot rely on a real MySQL instance, use model/database mocking around the route layer to prove contract behavior deterministically

### Manual Mini Program Verification

Document a local operator flow:

1. Start backend in development mode
2. Log in from home page
3. Start a run
4. End a run with a known score
5. Confirm success feedback
6. Open leaderboard
7. Confirm the player score and rank reflect the submitted result

## Documentation Changes

Update repository docs to cover:

- exact local startup commands for backend
- required environment variables for development login testing
- how to run the backend test suite for this closed loop
- known limits of the current deployment path

The documentation should describe what is actually supported now, not aspirational future infrastructure.

## Implementation Plan Preview

The implementation phase should proceed in this order:

1. make Express app import-safe for tests
2. normalize closed-loop response serializers
3. add backend validation and leaderboard query hardening
4. fix mini program login and score submission integration
5. replace leaderboard fake fallback with explicit error UI
6. add automated tests
7. refresh docs and verification steps

## Acceptance Criteria

- A development login from the mini program stores a valid token and normalized user payload
- Finishing a game submits score data successfully through the authenticated API
- A successful score submission updates the locally cached user summary
- The leaderboard page renders real backend data only
- Automated tests cover the main success path and the key auth/validation failures
- Local documentation explains how to reproduce and verify the flow from scratch
