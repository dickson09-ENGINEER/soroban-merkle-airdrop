# Frequently Asked Questions

---

## General

### What is soroban-merkle-airdrop?

`soroban-merkle-airdrop` is a gas-efficient token distribution system for the
Stellar network. Instead of pushing tokens to thousands of addresses up-front,
the organiser stores a single 32-byte Merkle root on-chain. Recipients claim
their allocation by submitting a compact Merkle proof — paying only for their
own transaction.

---

### How do I verify that my address is included in the airdrop?

Look up your address in the `merkle-tree.json` file distributed by the airdrop
organiser (typically published on IPFS or the project website). Your entry will
contain your allocated `amount` and a `proof` array. You can pass those
directly to the `claim` function.

---

### What happens if I miss the claim window?

Each airdrop sets an `expiration` timestamp at deployment. After that timestamp
the admin may call `reclaim()` to recover any unclaimed tokens. If you miss the
window your allocation is not automatically forfeited until `reclaim()` is
called, but once called the tokens return to the admin and cannot be claimed.

---

### Can I claim on behalf of someone else?

No. The `claim` function calls `claimant.require_auth()`, which means the
transaction must be signed by the claimant's key. The claimant must initiate
their own claim.

---

## Contract queries

### What is the difference between `claimed_count` and `total_claimed`?

These two read-only functions expose different views of the claim activity:

| Function | Return type | What it measures |
|---|---|---|
| `claimed_count()` | `u32` | The number of **unique addresses** that have successfully called `claim()`. Each address is counted once regardless of their token allocation. |
| `total_claimed()` | `i128` | The **sum of all token amounts** transferred via successful `claim()` calls. This is the aggregate tokens-out figure. |

**Example:** if 500 addresses have claimed, with allocations ranging from
100 to 10 000 tokens each, then:

- `claimed_count()` returns `500`
- `total_claimed()` might return `2 450 000` (the sum of all 500 allocations)

Use `claimed_count` to track participation (how many people have claimed) and
`total_claimed` to track distribution volume (how many tokens have left the
contract). To find the remaining undistributed balance use:

```
remaining ≈ total_deposited() - total_claimed()
```

> See also: [`total_deposited`](./contract-abi.md#total_deposited) and the
> cross-references in [`contract-abi.md`](./contract-abi.md#claimed_count).

---

### Why does `is_claimed` take an address argument when `claimed_count` does not?

`is_claimed(address)` answers a per-claimant question ("has *this* address
claimed?") and must look up persistent storage keyed by that address.
`claimed_count()` returns a single aggregate counter stored in instance
storage — no address argument is needed.

---

## Fees and storage

### Who pays the storage rent for my claim entry?

You do, as the claimant. Each successful `claim()` writes a persistent
`DataKey::Claimed(address)` entry with a ~2-year TTL. The rent for that entry
is charged as part of your claim transaction fee. See
[`docs/fee-estimation.md`](./fee-estimation.md) for detailed cost breakdowns.

---

### Can I re-claim if my Claimed flag expires?

The `Claimed` flag TTL is set to `CLAIMED_TTL` (~2 years) at claim time. If
the flag archives before the airdrop `expiration`, a re-claim would
theoretically pass the duplicate-claim check. This is mitigated by setting
`CLAIMED_TTL` to comfortably exceed the airdrop window. Organisers should
verify this relationship before deploying. See
[`docs/fee-estimation.md`](./fee-estimation.md#how-claimed_ttl-affects-cost)
for guidance.

---

## Development

### Where do I start if I want to contribute?

Read [`CONTRIBUTING.md`](../CONTRIBUTING.md) for setup instructions, build
commands, and PR guidelines.

### Where are the Merkle algorithm details documented?

See [`docs/architecture.md`](./architecture.md#merkle-algorithm). The leaf
hash and node hash formulas are described in full, along with proof structure.
