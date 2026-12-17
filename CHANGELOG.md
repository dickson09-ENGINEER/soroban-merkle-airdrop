# Changelog

All notable changes to this project will be documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- `initialize` contract function: sets admin, token address, Merkle root, total amount, and expiration timestamp
- `claim` contract function: verifies a Merkle proof and transfers the allocated tokens to the claimant
- `set_active` contract function: pauses or resumes claims (admin only)
- `reclaim` contract function: returns all remaining unclaimed tokens to the admin after the expiration timestamp
- `restore` contract function: re-extends the TTL of instance and per-claimant storage entries to prevent archival
- Query functions: `merkle_root`, `is_claimed`, `is_active`, `token`, `admin`, `total_deposited`, `expiration`
- SHA-256 Merkle algorithm with lexicographic node sorting for position-independent trees
- Double-hash leaf encoding: `SHA-256(SHA-256(address_strkey_utf8_bytes) ++ amount_be16)`
- TypeScript SDK (`@soroban-merkle-airdrop/sdk`): `buildMerkleTree`, `verifyProof`, `leafHash`, `hashPair`
- SDK client via `createAirdropClient`: `isClaimed`, `isActive`, `merkleRoot`, `totalDeposited`, `claim`, `buildClaimTransaction`, `submitSignedTransaction`
- `AirdropContractError` typed error class with numeric codes matching the on-chain `AirdropError` enum
- `RpcError` typed error class for network-level and RPC failures
- `NETWORKS` presets for Stellar testnet and mainnet RPC endpoints
- CLI tool (`merkle-airdrop`) with `generate`, `claim`, `status`, and `deploy` commands
- Next.js web claim frontend with eligibility check and Freighter wallet claim UI
- Freighter wallet integration via `buildClaimTransaction` + `submitSignedTransaction` flow
- GitHub Actions CI workflow (`ci.yml`) running on every push and pull request
- GitHub Actions deploy workflow (`deploy.yml`) for manual testnet/mainnet deployments
- GitHub Actions publish workflow (`publish.yml`) for SDK package releases
- GitHub issue templates for bug reports and feature requests
- GitHub pull request template
- Architecture documentation (`docs/architecture.md`)
- Fee estimation documentation (`docs/fee-estimation.md`)
- `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, and `SECURITY.md` community files
