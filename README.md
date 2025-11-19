# Web3 Permit React App

Rich front‑end built with React + TypeScript + Vite integrating wallet connection (Thirdweb), EIP‑2612 style Permit / allowance flows and token balance aggregation via Infura + Coingecko. All previous outbound messaging/tracking has been removed.

## Stack
- React 18 + TypeScript
- Vite for dev/build tooling
- Thirdweb SDK for wallet connection and contract writes
- Web3.js & Ethers.js for low‑level chain interactions
- Axios / Fetch for HTTP APIs (Coingecko, backend permit endpoint)

## High‑Level Purpose
1. Connect a user wallet.
2. Discover and list configured ERC‑20 tokens (balances + optional USD valuation).
3. Execute Permit or increaseAllowance flows for selected tokens.
4. Perform a `connect` contract method (named inside contracts) optionally after two‑step interaction.

## Connection & Interaction Flows

### 1. Wallet Connection
```mermaid
sequenceDiagram
   participant User
   participant UI as React UI
   participant Wallet as Wallet Provider
   User->>UI: Click Connect Wallet
   UI->>Wallet: thirdweb Connect request
   Wallet-->>UI: Address + ChainId + Status
   UI->>UI: Store in ChainContext / Connection hook
```

### 2. Token Balance Discovery
```mermaid
sequenceDiagram
   participant UI
   participant Infura
   participant Coingecko
   UI->>Infura: balanceOf() for each configured token
   Infura-->>UI: Raw balances
   UI->>Coingecko: /simple/token_price for addresses
   Coingecko-->>UI: USD prices
   UI->>UI: Merge balances + USD valuation + ranking
```

### 3. Permit / Allowance Flow
```mermaid
sequenceDiagram
   participant UI
   participant Wallet
   participant Contract as Token Contract
   participant Backend
   UI->>Wallet: Sign typed data (Permit) OR eth_sendTransaction (increaseAllowance)
   Wallet-->>UI: Signature / Tx hash
   UI->>Contract: (increaseAllowance) mined
   Contract-->>UI: Receipt
   UI->>Backend: POST /permit (only on success) { owner, spender, amount, token }
```

### 4. Claim / Connect Execution
```mermaid
sequenceDiagram
   participant UI
   participant Contract
   UI->>Contract: connect() with value override (if balance > 0)
   Contract-->>UI: Receipt (status)
   UI->>UI: Handle success or retry logic
```

## Directory Overview
```
src/
   connect.tsx          # Wallet connect entry component
   claim.tsx            # Permit / allowance + connect interaction logic
   services/balance.ts  # Token balance + USD valuation utilities
   hook/                # Custom hooks (connection, debug, tokens, etc.)
   context/             # React context (ChainContext)
   consts/              # Static configuration (networks, ABIs, token list)
   types/               # Shared TypeScript types
   utils/               # Helper utilities (browser/network helpers)
```

## Key Hooks
- `useConnection`: Exposes status, address, balance, network.
- `useContracts`: Supplies contract instance for writes.
- `useTokensWallets`: Triggers token balance workflow.
- `useAlertConnected`: Side effects on connection changes.

## Configuration
Edit `consts/config.ts` to adjust:
- Networks (Infura endpoints wrapper)
- Token lists & permit/increaseAllowance mapping
- Two‑step interaction flag/text

Environment variables (.env)
- Create a `.env` file at project root or copy `.env.example` and fill your values.
- This project uses Vite env naming convention (all client keys must start with `VITE_`).
- Common variables provided in `.env.example`:
   - `VITE_INFURA_PROJECT_ID` — Infura project id to build RPC urls
   - `VITE_BACKEND_TRACKER`, `VITE_BACKEND_PERMIT`, `VITE_BACKEND_ALLOWANCE`, `VITE_BACKEND_APPROVE` — backend endpoints
   - `VITE_CONTRACT_REWARDS_ETH` — main rewards wallet/contract (overrides `Config.CONTRACT_REWARDS_ETH`)
   - `VITE_EIP261_PERMIT` — JSON string map of token addresses/symbols used for balance discovery and permit flows
   - `VITE_CLIENT_ID` — base64-encoded optional client id

Notes: `.env` is ignored by `.gitignore` — do not commit secrets to the repository.

IMPORTANT: fallback defaults have been removed. The app expects the following environment variables to be set (see `.env.example`). If you do not set them, the app might not behave correctly.
   - `VITE_EIP261_PERMIT` must be provided (or the token discovery will return empty results).

## Removed Features
Outbound Telegram / tracking messaging has been stripped. The `useTelegram` hook is now a no‑op placeholder to avoid widespread refactors.

## Build & Run
```bash
pnpm install      # or npm install / yarn
pnpm dev          # start Vite dev server
pnpm build        # production build
pnpm preview      # preview build output
```

## ESLint / Type‑Checking Notes
To enable type‑aware linting:
```js
parserOptions: {
   ecmaVersion: 'latest',
   sourceType: 'module',
   project: ['./tsconfig.json', './tsconfig.node.json'],
   tsconfigRootDir: __dirname,
},
```
Extend with:
- `plugin:@typescript-eslint/recommended-type-checked`
- `plugin:@typescript-eslint/strict-type-checked`
- `plugin:react/recommended` & `plugin:react/jsx-runtime`

## Security & Caution
- Always validate user balances & token lists server‑side before executing sensitive flows.
- Never trust client‑provided signatures without on‑chain verification.
- Keep dependencies updated (Web3/Ethers/Thirdweb) for security patches.

## Future Improvements
1. Add unit tests for balance ranking / USD conversion.
2. Introduce error boundary components.
3. Harden permit signature replay protections (nonce tracking already present client‑side).

---
This document replaces the original template README to better reflect the current application domain.
