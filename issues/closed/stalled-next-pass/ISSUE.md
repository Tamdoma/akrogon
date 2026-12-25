# Issue: stalled-next-pass

- [one-visit-per-leaf](one-visit-per-leaf/brief.md): one `akrogon next` sweep dispatches each leaf at most once and lists `issues/closed` once per dependency check, so a pass holds the global lock for a short time
