# Contract ABI Reference

This document describes every public function exposed by `AirdropContract`
in `contracts/airdrop/src/lib.rs`.

---

## Initialisation

### `initialize`

```rust
pub fn initialize(
    env: Env,
    admin: Address,
    token: Address,
    merkle_root: BytesN<32>,
    total_amount: i128,
    expiration: u64,
) -> Result<(), AirdropError>
```

Initialises the airdrop. Must be called once before any claims. Transfers
`total_amount` tokens from `admin` into the contract via SEP-41.

| Parameter | Type | Description |
|---|---|---|
| `admin` | `Address` | Controls pause and reclaim. Must sign the transaction. |
| `token` | `Address` | SEP-41 token contract address to distribute. |
| `merkle_root` | `BytesN<32>` | 32-byte Merkle root of the `(address, amount)` tree. |
| `total_amount` | `i128` | Total tokens deposited. Must be > 0. |
| `expiration` | `u64` | Unix timestamp (seconds) after which `reclaim()` is permitted. |

**Errors:** `AlreadyInitialized`, `ZeroAmount`

**Events:** publishes `("init", admin)` → `(merkle_root, total_amount)`

---

## Claim

### `claim`

```rust
pub fn claim(
    env: Env,
    claimant: Address,
    amount: i128,
    proof: Vec<BytesN<32>>,
) -> Result<(), AirdropError>
```

Claims tokens from the airdrop. The claimant proves their inclusion by
supplying a Merkle `proof`. Tokens are transferred immediately on success.

| Parameter | Type | Description |
|---|---|---|
| `claimant` | `Address` | Address claiming tokens. Must sign the transaction. |
| `amount` | `i128` | Token amount allocated to this claimant in the Merkle tree. |
| `proof` | `Vec<BytesN<32>>` | Ordered sibling hashes from leaf to root. |

**Errors:** `NotInitialized`, `NotActive`, `ZeroAmount`, `AlreadyClaimed`,
`InvalidProof`

**Events:** publishes `("claimed", claimant)` → `amount`

---

## Admin

### `set_active`

```rust
pub fn set_active(env: Env, active: bool) -> Result<(), AirdropError>
```

Pauses (`false`) or unpauses (`true`) the airdrop. Only the admin can call
this.

**Events:** publishes `("paused", admin)` → `active`

---

### `reclaim`

```rust
pub fn reclaim(env: Env) -> Result<i128, AirdropError>
```

Transfers the contract's remaining token balance back to the admin. Only
callable after `ledger.timestamp >= expiration`.

**Returns:** the amount of tokens transferred back.

**Errors:** `NotInitialized`, `NotYetExpired`

**Events:** publishes `("reclaimed", admin)` → `balance`

---

### `restore`

```rust
pub fn restore(env: Env)
```

Extends instance storage TTL back to `INSTANCE_TTL` ledgers. Anyone can
call this to restore an archived contract — no authentication required.

---

## Queries

### `merkle_root`

```rust
pub fn merkle_root(env: Env) -> Option<BytesN<32>>
```

Returns the Merkle root stored at initialisation, or `None` if not
initialised. Also extends instance storage TTL.

---

### `is_claimed`

```rust
pub fn is_claimed(env: Env, claimant: Address) -> bool
```

Returns `true` if `claimant` has already successfully called `claim()`.
Checks persistent storage keyed by the claimant's address.

---

### `is_active`

```rust
pub fn is_active(env: Env) -> bool
```

Returns `true` if the airdrop is currently accepting claims.

---

### `token`

```rust
pub fn token(env: Env) -> Option<Address>
```

Returns the SEP-41 token contract address.

---

### `admin`

```rust
pub fn admin(env: Env) -> Option<Address>
```

Returns the admin address.

---

### `total_deposited`

```rust
pub fn total_deposited(env: Env) -> i128
```

Returns the total token amount deposited at initialisation. This is the
gross supply put into the contract and does not decrease as claims are made.

To estimate the remaining undistributed balance use:

```
remaining ≈ total_deposited() - total_claimed()
```

> See also: [`total_claimed`](#total_claimed)

---

### `claimed_count`

```rust
pub fn claimed_count(env: Env) -> u32
```

Returns the number of **unique addresses** that have successfully claimed.
Each address increments this counter by exactly one when it calls `claim()`,
regardless of its token allocation.

This is a participation metric — it tells you *how many people* have claimed.

> **Not to be confused with `total_claimed`**, which sums token amounts rather
> than counting addresses. See [`total_claimed`](#total_claimed) and the
> [FAQ entry](./faq.md#what-is-the-difference-between-claimed_count-and-total_claimed)
> for a worked example.

---

### `total_claimed`

```rust
pub fn total_claimed(env: Env) -> i128
```

Returns the **sum of all token amounts** transferred via successful `claim()`
calls. This is a running total of tokens that have left the contract.

This is a volume metric — it tells you *how many tokens* have been distributed.

> **Not to be confused with `claimed_count`**, which counts unique claimant
> addresses rather than summing amounts. See [`claimed_count`](#claimed_count)
> and the [FAQ entry](./faq.md#what-is-the-difference-between-claimed_count-and-total_claimed)
> for a worked example.

---

### `expiration`

```rust
pub fn expiration(env: Env) -> Option<u64>
```

Returns the Unix timestamp (seconds) after which `reclaim()` is permitted.

---

## Error types

Defined in `contracts/airdrop/src/types.rs`:

| Variant | Code | Description |
|---|---|---|
| `AlreadyInitialized` | 1 | `initialize` called more than once. |
| `ZeroAmount` | 2 | `amount` is zero or negative. |
| `NotInitialized` | 3 | Required storage key not found. |
| `NotActive` | 4 | Airdrop is paused. |
| `AlreadyClaimed` | 5 | Claimant has already claimed. |
| `InvalidProof` | 6 | Merkle proof did not verify against the stored root. |
| `NotYetExpired` | 7 | `reclaim()` called before the expiration timestamp. |
