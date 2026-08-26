# Certificate Verification System (Problem 3 — Blockchain)

A blockchain-based certificate verification system for student achievements.
Certificates are issued and verified **on-chain**; rich metadata is stored
**off-chain on IPFS**, with only its content hash (CID) anchored on-chain.

Built for the Education Management System skill assessment.

## How it works

```
Admin issues certificate
        │
        ├─►  1. Metadata (student, course, achievement) uploaded to IPFS (Pinata)
        │        └─►  returns a CID
        │
        └─►  2. issueCertificate(certId, student, course, CID) called on-chain
                 └─►  contract stores the record + emits an event

Anyone verifies
        │
        └─►  verifyCertificate(certId)  (free, read-only)
                 └─►  returns validity + data + the IPFS CID for full metadata
```

This is the standard **off-chain data / on-chain reference** pattern: heavy
metadata lives on IPFS (cheap, content-addressed), while the chain stores only
the compact CID plus the authoritative validity state.

## Security design decisions

This is the part that matters most for a system that anchors credentials, so
each choice is deliberate:

- **Access control on issuance & revocation** — only the `admin` can issue or
  revoke. Without this, anyone could mint fake credentials, which would make
  the whole registry worthless. Enforced with an `onlyAdmin` modifier.
- **No silent overwrites** — `issueCertificate` reverts with `AlreadyIssued`
  if a certificate id already exists, so an existing valid certificate can
  never be overwritten by reusing its id.
- **Free, permissionless verification** — `verifyCertificate` is a `view`
  function: anyone can confirm authenticity without gas or permissions, which
  is the whole point of putting verification on-chain.
- **Revocation lifecycle** — certificates issued in error can be invalidated
  (`revokeCertificate`), rather than being permanent and unfixable.
- **Anti-bricking on admin transfer** — `transferAdmin` rejects the zero
  address, so the contract can't be accidentally left with no admin forever.
- **Gas-efficient custom errors** — `NotAdmin`, `AlreadyIssued`, etc. instead
  of revert strings (Solidity ≥0.8.4 best practice).
- **Secrets never in the frontend** — the Pinata JWT lives in `.env` (git-
  ignored) and is used server-side only. The browser demo never embeds it; in
  production the IPFS upload runs through a backend endpoint (see Production
  notes).

These are covered by an automated test suite (below), including the adversarial
cases (non-admin issuance, double issuance, zero-address transfer).

## Project structure

```
contracts/CertificateRegistry.sol   Smart contract (issue / verify / revoke)
test/CertificateRegistry.ts         Security-focused test suite (6 tests)
scripts/deploy.js                   Deploy the contract to a network
scripts/demo.js                     End-to-end demo: issue + verify on-chain
ipfs/pinata.js                      Uploads certificate metadata to IPFS (Pinata)
ipfs/test-upload.js                 Standalone IPFS upload check
demo/index.html                     Web3 frontend: wallet + issue/verify UI
demo/abi.json                       Contract ABI for the frontend
```

## Running it

### Prerequisites
- Node.js 22+
- A Pinata account + JWT (free tier) for the IPFS part

### Setup
```bash
npm install
cp .env.example .env      # then put your PINATA_JWT in .env
```

### Compile & test
```bash
npx hardhat compile
npx hardhat test          # runs the 6 security tests
```

### Deploy to a local chain
```bash
# terminal 1: start a local Hardhat node
npx hardhat node

# terminal 2: deploy
npx hardhat run scripts/deploy.js --network localhost
```

### End-to-end demo (issue + verify on-chain)
```bash
npx hardhat run scripts/demo.js --network localhost
```

### IPFS upload check
```bash
node ipfs/test-upload.js  # uploads sample metadata, prints the CID + gateway URL
```

### Web3 frontend
```bash
cd demo && python3 -m http.server 8080
# open http://localhost:8080 with MetaMask connected to the local Hardhat network
```

## Tests

The suite verifies both the happy path and the adversarial cases:

1. Admin issues a certificate and it verifies correctly
2. A non-admin is blocked from issuing (access control)
3. Issuing the same id twice is rejected
4. Admin can revoke a certificate
5. Verifying a non-existent certificate returns `valid = false`
6. Admin transfer works and rejects the zero address

## Production notes

A few things I'd do differently for a real deployment, beyond this assessment scope:

- **IPFS upload via backend** — move the Pinata upload behind a backend
  endpoint so the JWT is never exposed to the browser (the demo keeps it
  server-side already; this wires it into the app's API).
- **Deploy target** — deploy to the intended chain (e.g. Polygon or a testnet
  first), with the admin key held in a hardware wallet or multisig rather than
  a single EOA.
- **Frontend integration** — port the demo's Web3 logic into the app's React
  components (the demo is intentionally standalone to keep the blockchain logic
  clear and reviewable).

## Tech

Solidity ^0.8.28 · Hardhat · Ethers.js v6 · Mocha/Chai · Pinata (IPFS)
