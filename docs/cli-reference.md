# CLI Reference

Command reference for the `merkle-airdrop` CLI (`cli/`).

## `generate`

Build a Merkle tree (root + per-address proofs) from an airdrop list and write it to a JSON file.

```bash
merkle-airdrop generate \
  --input  recipients.csv \
  --output tree.json \
  --contract-id CAAA...
```

| Option | Required | Description |
|--------|----------|-------------|
| `-i, --input <file>` | yes | Input list of `{address, amount}` recipients (CSV or JSON). |
| `-o, --output <file>` | yes | Output JSON file for the Merkle tree and proofs. |
| `-c, --contract-id <address>` | yes | Deployed airdrop contract address (`C...`); used as the domain separator in leaf hashes. |
| `--format <fmt>` | no | Input format: `csv` (default) or `json`. |
| `--has-header` | no | CSV only: force-skip the first data row as a header. |
| `--json` | no | Print the tree JSON to stdout instead of writing `--output`. |

### CSV input (default)

One `address,amount` pair per line. Blank lines and `#` comment lines are ignored, and a leading header row whose first field is `address` is auto-detected and skipped.

```csv
address,amount
GBTL47RTFR5EKMZSXWOQU735WBK7LRPPDIDK3JTNTCZZ7NUBBRDTVSK2,1000
GAYOLLLUIZE4DZMBB2ZBKGBUBZLIOYU6XFLW37GBP2VZD3ABNXCW4BVA,500
```

### JSON input (`--format json`)

The input file is parsed as a JSON array of `{address, amount}` objects — convenient for scripts that already emit JSON. Amounts may be strings or numbers; addresses must be valid Stellar strkeys (`G...` accounts or `C...` contracts). The same validation rules as CSV apply: invalid addresses, missing fields, non-integer amounts, and amounts of zero or less are rejected with the offending entry number, and duplicate addresses abort the run.

```json
[
  { "address": "GBTL47RTFR5EKMZSXWOQU735WBK7LRPPDIDK3JTNTCZZ7NUBBRDTVSK2", "amount": "1000" },
  { "address": "GAYOLLLUIZE4DZMBB2ZBKGBUBZLIOYU6XFLW37GBP2VZD3ABNXCW4BVA", "amount": 500 }
]
```

A CSV list and its equivalent JSON array always produce the identical Merkle root.
