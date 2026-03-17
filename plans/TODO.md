# canopy/server-sent-events — TODO

## Status: Production Ready (v1.0.0)

EventSource with typed message handling. Auto-reconnection. Effect module.

---

## Features to Add

- [ ] Custom headers support (EventSource doesn't natively support this — may need fetch-based polyfill)
- [ ] POST-based SSE (fetch with ReadableStream)
- [ ] Last-Event-ID tracking for resumption
- [ ] Connection quality monitoring
- [ ] Event buffering during reconnection
- [ ] SSE with authentication token refresh

---

## Test Improvements

- [ ] Good coverage (2 test files, 65 tests) — maintain for new additions
