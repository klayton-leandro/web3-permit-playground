# Web3 Permit Playground

> **Production-ready React dApp showcasing EIP-2612 gasless token approvals with comprehensive testing and documentation**

Rich front‑end built with React + TypeScript + Vite integrating wallet connection (Thirdweb), EIP‑2612 style Permit / allowance flows and token balance aggregation via Infura + Coingecko. All previous outbound messaging/tracking has been removed.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.2-61dafb)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-4.4-646cff)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## 🚀 Live Demo

**[View Live Demo →](https://your-vercel-deployment.vercel.app)** _(Deploy to add link)_

> **Note**: Connect with MetaMask or WalletConnect to test permit flows on Ethereum mainnet/testnet.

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

### Development

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:5173)
npm run dev

# Run tests in watch mode
npm test

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

### Production Build

```bash
# Type-check and build
npm run build

# Preview production build locally
npm preview

# Lint codebase
npm run lint
```

### Environment Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Fill in required values:
   ```env
   VITE_INFURA_PROJECT_ID=your_infura_key
   VITE_CLIENT_ID=your_thirdweb_client_id
   VITE_CONTRACT_REWARDS_ETH=0x...
   VITE_EIP261_PERMIT=[{"name":"USDT","address":"0x...","decimals":6}]
   ```

3. **IMPORTANT**: All environment variables are **required** (no fallbacks)

## 📚 Documentation

- **[EIP-2612 Permit Technical Guide](./docs/EIP-2612-PERMIT.md)** - Deep dive into permit signatures, security, v/r/s recovery
- **[Architecture Documentation](./docs/ARCHITECTURE.md)** - Project structure, design patterns, data flow diagrams
- **[Environment Variables](./docs/ENVIRONMENT.md)** - Complete env var reference _(create this)_

## 🧪 Testing

This project includes comprehensive test coverage:

```bash
# Run all tests
npm test

# Watch mode for development
npm run test:watch

# Coverage report (HTML output in coverage/)
npm run test:coverage

# Interactive test UI
npm run test:ui
```

### Test Structure
```
src/
├── hook/__tests__/
│   ├── useConnection.test.ts
│   └── useTelegram.test.ts
├── services/__tests__/
│   └── balance.test.ts
└── test/
    └── setup.ts              # Global test configuration
```

### What's Tested
- ✅ Custom React hooks (wallet connection, contracts)
- ✅ Token balance service & USD conversion
- ✅ EIP-2612 permit signature generation
- ✅ Nonce management and signature recovery
- ✅ Error handling and edge cases

## 🚢 Deployment

### Deploy to Vercel (Recommended)

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Deploy**:
   ```bash
   vercel
   ```

3. **Configure Environment Variables** in Vercel Dashboard:
   - Go to Project Settings → Environment Variables
   - Add all `VITE_*` variables from `.env.example`
   - Deploy again: `vercel --prod`

4. **Update README** with your live demo URL

### Alternative: Netlify

1. **Build settings**:
   - Build command: `npm run build`
   - Publish directory: `dist`

2. **Environment variables**:
   - Add all `VITE_*` variables in Netlify UI

### Deploy Configuration Files

Create `vercel.json`:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

Or `netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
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

### Planned Features
1. ✅ ~~Add unit tests for balance ranking / USD conversion~~ (Completed)
2. ✅ ~~Comprehensive EIP-2612 documentation~~ (Completed)
3. 🚧 Error boundary components
4. 🚧 Hardware wallet support (Ledger, Trezor)
5. 🚧 Multi-chain support (Polygon, BSC, Arbitrum)
6. 🚧 Batch permit operations
7. 🚧 Transaction history & activity log
8. 🚧 Gas estimation preview
9. 🚧 Dark/light mode toggle
10. 🚧 Responsive mobile design

### Security Hardening
- ✅ Permit signature replay protection (nonce tracking)
- 🚧 Transaction simulation before signing
- 🚧 Phishing detection
- 🚧 Rate limiting on backend endpoints

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Add tests for new functionality
4. Update documentation
5. Commit changes (`git commit -m 'Add amazing feature'`)
6. Push to branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Code Standards
- TypeScript strict mode enabled
- ESLint compliance required
- Test coverage > 70%
- Components < 300 lines
- Meaningful commit messages

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

## 🙏 Acknowledgments

- [Thirdweb](https://thirdweb.com/) for wallet integration SDK
- [OpenZeppelin](https://openzeppelin.com/) for ERC20Permit reference implementation
- [Ethers.js](https://docs.ethers.org/) for Ethereum interactions
- [Vite](https://vitejs.dev/) for blazing fast dev experience

## 📞 Contact & Support

- **Author**: Klayton Leandro Matos de Paula
- **GitHub**: [@klayton-leandro](https://github.com/klayton-leandro)
- **Issues**: [Report bugs or request features](https://github.com/klayton-leandro/web3-permit-playground/issues)

---

**⭐ Star this repo if you find it helpful!**
