# Frequently Asked Questions

Answers to common questions about the soroban-merkle-airdrop contract, its SDK, and running an airdrop. For deployment walkthroughs see [deploying.md](./deploying.md); for design rationale see [architecture.md](./architecture.md).

## Batch claiming

### Can I claim for multiple addresses at once?

Yes. The contract exposes `batch_claim(entries, proofs)`, which settles several allocations in a single transaction instead of one `claim` per recipient.

`entries` and `proofs` are parallel vectors: `proofs[i]` must be the Merkle proof for `entries[i]`, where each entry carries the claimant's address and allocated amount:

```bash
stellar contract invoke \
  --network testnet \
  --id "$CONTRACT_ID" \
  -- batch_claim \
  --entries '[{"claimant": "G...", "amount": "1000"}, {"claimant": "G...", "amount": "500"}]' \
  --proofs '[[{"bytes": "..."}], [{"bytes": "..."}]]'
```

Two things distinguish it from calling `claim` repeatedly:

* **Every claimant must authorise the call.** `batch_claim` runs `require_auth` for each distinct claimant, so the transaction has to carry a valid signature (or Soroban auth entry) from everyone being paid in the batch.
* **A repeated claimant aborts the batch.** Including the same address twice is rejected by the per-address "already claimed" guard rather than silently paying it twice.

The SDK and CLI currently expose single-claim flows only; batching is a contract-level feature.

### What happens if one entry in a batch fails?

The batch is **all-or-nothing**. `batch_claim` processes entries in order and stops at the first failure — an invalid proof, a wrong amount, an address that already claimed, or a paused airdrop — and returns that entry's error. Because Soroban applies contract invocations transactionally, every earlier claim in the same invocation is rolled back along with it: no tokens move, no addresses are marked as claimed, and no `claimed` events are emitted.

Practical consequences:

* You never get a partially paid batch, so there is no manual reconciliation of which entries succeeded.
* The error reported is from the *first* failing entry; later entries were never evaluated.
* Fix or remove the offending entry and resubmit the whole batch.
* An empty batch is a valid no-op.

### How large can a batch be?

There is no contract-level cap — the limits are the network's:

* **Transaction size.** A Soroban transaction envelope must stay under the network's transaction size limit (on the order of 100 KB of XDR). Every entry and proof adds roughly 1 KB or more, so proofs are usually the binding constraint.
* **Resource limits.** Each claim costs simulation-verified instructions, read/write ledger entries, and CPU/memory budget; exceeding any budget rejects the transaction.
* **Authorisation weight.** Every distinct claimant adds signature/auth data to the envelope, which grows both size and fee.

As a rule of thumb, keep batches to **100 entries or fewer** and always confirm the actual limit for your tree shape by simulating the transaction (or a dry-run `stellar contract invoke`) before submitting. If a batch is rejected for size or resources, split it into several smaller `batch_claim` transactions.
