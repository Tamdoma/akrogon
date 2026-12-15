# Issue: tier-runtime

- [one-runtime](one-runtime/brief.md): each e2e tier session runs in one short runtime under the real runtime dir, so its socket path no longer grows with the root, terminals inherit the tier's values with matching hc caller identity, and no harness shim is needed.
