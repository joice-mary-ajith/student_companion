# CampusPulse End-to-End Test Report

**Test date:** 2026-12-13
**Environment:** Windows, local Docker Compose infrastructure, Node/BFF on port 4000, Expo web on port 8081
**Scope:** Source-derived test plan because no testing guide file or attached guide was found in the project
**Data handling:** No reset or deletion was performed. Test writes were limited to assignments, broadcasts, quiz attempts/questions, doubts/answers, PostgreSQL outbox events, and test Redis cache entries.

## Summary

| Status | Count |
|---|---:|
| PASS | 34 |
| FAIL | 1 |
| BLOCKED | 1 |
| NOT TESTED | 2 |

Initial API matrix: 32 PASS, 1 FAIL (later confirmed PASS after Redis rehydration). Two authorization defects were found and fixed, and both reruns now pass.

## Environment and startup

| Test | Status | Evidence / notes |
|---|---|---|
| Docker infrastructure availability | PASS | PostgreSQL, MongoDB, Redis, RabbitMQ, Prometheus, and Grafana containers were running. |
| Backend startup | PASS | `backend/package.json` uses `npm start` -> `node src/server.js`. BFF is listening on port 4000 after restart. |
| Frontend startup | PASS | Expo web is reachable at `http://localhost:8081`. |
| Dependency health | PASS | `/health` reported `status: ok` with PostgreSQL, MongoDB, Redis, and RabbitMQ `up`. |
| Test guide discovery | BLOCKED | No testing guide or guide-named document was found outside dependencies. The test plan was derived from source routes, UI screens, architecture docs, and workflows. |

## Authentication and authorization

| Test | Status | Evidence |
|---|---|---|
| Student login | PASS | HTTP 200; `/auth/me` returned role `student`. |
| Teacher login | PASS | HTTP 200; `/auth/me` returned role `teacher`. |
| Admin login | PASS | HTTP 200; `/auth/me` returned role `admin`. |
| Missing bearer token blocked | PASS | HTTP 401 `Missing Bearer token`. |
| Invalid/expired bearer token blocked | PASS | HTTP 401 `Invalid or expired token`. |
| Student broadcast blocked | PASS | HTTP 403 role requirement. |
| Student grading blocked | PASS | HTTP 403 role requirement. |
| Student quiz authoring blocked | PASS | HTTP 403 role requirement. |
| Student assignment creation | FAIL -> PASS after fix | Before fix, HTTP 201 was returned. Added `requireRole('teacher','admin')`; rerun returned HTTP 403. |
| Public registration role escalation | FAIL -> PASS after fix | Before fix, public `/auth/register` accepted `role=admin` and returned HTTP 201. Public registration is now limited to student accounts; rerun returned HTTP 403. |

## Student workflows

| Test | Status | Evidence |
|---|---|---|
| Student dashboard | PASS | Desktop and 390x844 mobile layouts rendered with timetable, deadlines, quiz, and doubt sections. |
| Theme switching | PASS | Toggle changed the active theme icon/state; no layout overflow observed. |
| Subject filter | PASS | `CS-302` filter returned exactly one matching lecture. |
| Timetable cache | PASS | `All Subjects` returned `X-Cache: MISS/HIT` behavior across requests. |
| Assignment creation by student blocked | PASS | HTTP 403 after fix. |
| Safe PDF submission | PASS | HTTP 200, `scanStatus=verified`, SHA-256 sample and scan timestamp returned. |
| Executable upload blocked | PASS | HTTP 422 `DISALLOWED_EXTENSION`. |
| Oversized upload blocked | PASS | HTTP 413 `SIZE_LIMIT` above 10 MB. |
| Student broadcast acknowledgement | PASS | HTTP 200 set `acknowledged=true`. |
| Quiz attempt | PASS | HTTP 201 attempt, MongoDB attempt record, mastery update, and Socket.IO event. |
| Student doubt creation | PASS | HTTP 201; MongoDB doubt was created with `open` status. |
| Student answer verification | PASS | Answer returned `verified=false`. |
| TA escalation | PASS | HTTP 200 set `needs_ta`; teacher Socket.IO room received `doubt:escalated`. |

## Teacher workflows

| Test | Status | Evidence |
|---|---|---|
| Teacher dashboard | PASS | Faculty overview rendered with pending grading, weak-topic, and doubt queue cards. |
| Room broadcast | PASS | HTTP 201 created a broadcast and updated matching lecture; Socket.IO `timetable:alert` received. |
| Assignment creation | PASS | HTTP 201 assignment record. |
| Assignment grading | PASS | HTTP 200 updated status, grade, feedback, and due label; `assignment:graded` event received. |
| Quiz question authoring | PASS | HTTP 201; question appeared in MongoDB and quiz bank. |
| TA assignment | PASS | HTTP 200 assigned `TA QA` and set the doubt status to `needs_ta`. |
| Faculty answer verification | PASS | HTTP 201 answer was `verified=true` and doubt became `ta_verified`. |

## Admin workflows

| Test | Status | Evidence |
|---|---|---|
| Admin dashboard | PASS | Operations, room broadcasts, TA escalations, and exam pulse sections rendered. |
| Admin pulse | PASS | HTTP 200 reported uptime, requests, latency, memory, and RabbitMQ status. |
| Admin room broadcast RBAC | PASS | Broadcast route allows teacher/admin as implemented. |
| Admin TA escalation RBAC | PASS | Assign-TA route allows teacher/admin as implemented. |

## Persistence and infrastructure

| Test | Status | Evidence |
|---|---|---|
| PostgreSQL persistence | PASS | Verified counts: users 3, lectures 4, broadcasts 2, assignments 5, outbox events 4. |
| MongoDB persistence | PASS | Verified counts: topics 4, questions 5, attempts 3, doubts 4. |
| Redis cache rehydration | PASS | Timetable and quiz cache keys both returned `exists=1` after rehydration. |
| Redis cache invalidation | PASS | Room and quiz mutations invalidated their corresponding cache keys. |
| RabbitMQ health | PASS | `/health` reported RabbitMQ `up`; queue `campuspulse.realtime` was running with one consumer and zero queued messages. |
| PostgreSQL outbox | PASS | 4/4 outbox events were published. |
| RabbitMQ-to-Socket.IO room event | PASS | `timetable:alert` received by a live student socket. |
| RabbitMQ-to-Socket.IO quiz event | PASS | `quiz:unlocked` received by a live student socket. |
| RabbitMQ-to-Socket.IO assignment event | PASS | `assignment:graded` received by a live student socket. |
| RabbitMQ-to-Socket.IO escalation event | PASS | `doubt:escalated` received by a live teacher socket. |

## UI and responsive layout

| Test | Status | Evidence |
|---|---|---|
| Login desktop | PASS | No horizontal overflow; role, email, password, and demo preview controls visible. |
| Login mobile, 390x844 | PASS | Document width matched 390 px viewport; controls and cards fit without horizontal overflow. |
| Student dashboard mobile | PASS | Subject filter, broadcast alert, lecture cards, bottom navigation, and responsive cards rendered. |
| Desktop dashboard | PASS | 1440x900 viewport had no horizontal overflow and desktop navigation appeared. |
| Unsupported admin icon | PASS after fix | Initial browser console warned that `monitoring` was not a valid Material icon. Replaced with `insights`; no post-fix icon warning remained. |
| Native Android layout | NOT TESTED | Requires Android emulator/device and Expo native build/runtime not available in this browser-only session. |
| Native iOS layout | NOT TESTED | Requires macOS/Xcode or a configured iOS simulator. |

## Manual verification required

| Item | Reason |
|---|---|
| Attached testing guide | No guide was present; source-derived coverage should be compared against the intended guide if supplied. |
| Native Android/iOS behavior | Browser/mobile-web testing cannot replace native Expo runtime verification. |
| Real file bytes and antivirus/ML scanning | The backend upload endpoint validates filename, extension, and reported size; it does not scan uploaded file contents or receive real multipart file bytes. |
| Production-grade identity provisioning | Demo role switching and public role selection are not a substitute for institutional identity provisioning. |

## Fixes applied

1. **Assignment creation authorization**
   - File: [assignments.js](backend/src/routes/assignments.js)
   - Added teacher/admin role guard to `POST /api/v1/assignments`.

2. **Public role escalation**
   - File: [auth.js](backend/src/routes/auth.js)
   - Public registration now rejects roles other than `student`.

3. **Unsupported Material icon**
   - File: [AppShell.js](frontend/src/components/AppShell.js)
   - Replaced `monitoring` with `insights`.

## Failures and defects

| Severity | Defect | Initial result | Fix/result |
|---|---|---|---|
| High | Student could create assignments through `POST /api/v1/assignments` | FAIL: HTTP 201 | Fixed with role guard; rerun PASS with HTTP 403 |
| Critical | Public registration could self-assign admin/teacher role | FAIL: HTTP 201 for admin role | Fixed: public registration limited to student; rerun PASS with HTTP 403 |
| Low | Admin nav console warning for unsupported `monitoring` icon | FAIL in browser console | Fixed by replacing with `insights`; rerun PASS |
| Low / test artifact | Redis cache availability appeared missing immediately after invalidating mutations | FAIL in the first matrix | PASS after rehydrating timetable and quiz keys; cache behavior itself was correct |

## Remaining risk

- File upload security is limited to metadata-based filename/extension/size checks and must not be treated as malware content scanning.
- Native mobile runtime and actual institutional identity data still require manual verification.
