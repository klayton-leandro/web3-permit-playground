# Web3 Permit Playground - Architecture Documentation

## Project Architecture

This project follows a modular architecture designed for Web3 dApp development with React and TypeScript.

\`\`\`
src/
├── components/          # Reusable UI components
├── consts/             # Constants and configuration
│   ├── balance.ts      # Token balance constants
│   └── config.ts       # App configuration (networks, contracts)
├── context/            # React Context providers
│   └── chain-context.tsx  # Blockchain network context
├── envs/               # Environment variable exports
├── hook/               # Custom React hooks
│   ├── useConnection.ts     # Wallet connection state
│   ├── useContracts.ts      # Smart contract instances
│   ├── useTokensWallets.ts  # Token balance discovery
│   └── useTelegram.ts       # Telemetry (disabled)
├── services/           # Business logic layer
│   └── balance.ts      # Token balance & pricing service
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── claim.tsx           # Permit claim flow component
├── connect.tsx         # Wallet connection UI
└── main.tsx           # App entry point
\`\`\`

## Key Design Patterns

### 1. Environment-Driven Configuration

All sensitive data is externalized to environment variables:

\`\`\`typescript
// src/envs/index.ts
export const INFURA_PROJECT_ID = import.meta.env.VITE_INFURA_PROJECT_ID;
export const CONTRACT_REWARDS_ETH = import.meta.env.VITE_CONTRACT_REWARDS_ETH;
export const EIP261_PERMIT = JSON.parse(import.meta.env.VITE_EIP261_PERMIT);
\`\`\`

**Benefits**:
- No hardcoded secrets in codebase
- Easy deployment across environments (dev/staging/prod)
- Security best practice for public repositories

### 2. Custom Hooks for Web3 Logic

Encapsulates blockchain interactions:

\`\`\`typescript
// useConnection - Wallet state management
const { address, chainId } = useConnection();

// useContracts - Contract instance provider
const { tokenContract } = useContracts(tokenAddress);

// useTokensWallets - Token balance discovery
const { tokens, totalUSD } = useTokensWallets(address);
\`\`\`

**Benefits**:
- Separation of concerns
- Reusable across components
- Easy to test in isolation

### 3. Service Layer Pattern

Business logic separated from UI:

\`\`\`typescript
// src/services/balance.ts
export async function getTokenBalance(address, tokenAddress, network) {
  const web3 = new Web3(infuraUrl);
  const contract = new web3.eth.Contract(ERC20_ABI, tokenAddress);
  return await contract.methods.balanceOf(address).call();
}
\`\`\`

**Benefits**:
- Testable without React
- Can be reused by different components
- Clear API boundaries

## Data Flow

### Wallet Connection Flow

\`\`\`mermaid
sequenceDiagram
    participant U as User
    participant UI as Connect Component
    participant TW as Thirdweb SDK
    participant W as Wallet (MetaMask)
    
    U->>UI: Click "Connect Wallet"
    UI->>TW: connectWallet()
    TW->>W: Request connection
    W->>U: Show approval popup
    U->>W: Approve
    W->>TW: Return address
    TW->>UI: Update useAddress hook
    UI->>U: Show connected state
\`\`\`

### Token Balance Discovery Flow

\`\`\`mermaid
sequenceDiagram
    participant C as Component
    participant H as useTokensWallets Hook
    participant S as Balance Service
    participant I as Infura RPC
    participant CG as Coingecko API
    
    C->>H: Request balances
    H->>S: getTokenBalance(address, token)
    S->>I: balanceOf(address)
    I->>S: Return balance
    S->>CG: Get token price (USD)
    CG->>S: Return price
    S->>H: Return balance + USD value
    H->>C: Update state with tokens
\`\`\`

### Permit Signature Flow

\`\`\`mermaid
sequenceDiagram
    participant U as User
    participant UI as Claim Component
    participant W as Wallet
    participant B as Backend
    participant BC as Blockchain
    
    U->>UI: Click "Claim"
    UI->>BC: Get current nonce
    BC->>UI: Return nonce
    UI->>UI: Build EIP-712 message
    UI->>W: Request signature
    W->>U: Show signing popup
    U->>W: Sign message
    W->>UI: Return signature (v, r, s)
    UI->>B: POST /permit {v, r, s, ...}
    B->>BC: Execute permit() + transfer()
    BC->>B: Transaction confirmed
    B->>UI: Success response
    UI->>U: Show success message
\`\`\`

## State Management

### Local Component State

Used for UI-specific state (modals, loading states):

\`\`\`typescript
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState<string | null>(null);
\`\`\`

### Context API

Used for global app state (network, theme):

\`\`\`typescript
// src/context/chain-context.tsx
export const ChainContext = createContext<ChainContextType>({
  currentChain: 'ethereum',
  switchChain: () => {},
});
\`\`\`

### Thirdweb Hooks

Manages wallet and blockchain state:

\`\`\`typescript
const address = useAddress();           // Current wallet address
const chainId = useChainId();           // Current network
const signer = useSigner();             // Ethers.js signer
const contract = useContract(address);  // Contract instance
\`\`\`

## Error Handling Strategy

### 1. Environment Validation

\`\`\`typescript
if (!Envs.INFURA_PROJECT_ID) {
  throw new Error('VITE_INFURA_PROJECT_ID is required');
}
\`\`\`

### 2. Graceful Degradation

\`\`\`typescript
if (!Config.Backend?.permit) {
  Config.Debug && console.warn("Backend permit URL not configured");
  return; // Skip permit flow
}
\`\`\`

### 3. User-Friendly Messages

\`\`\`typescript
try {
  await sendPermit();
} catch (error) {
  if (error.code === 'USER_REJECTED') {
    showError('Transaction cancelled by user');
  } else {
    showError('Failed to submit permit. Please try again.');
  }
}
\`\`\`

## Performance Optimizations

### 1. Parallel RPC Calls

\`\`\`typescript
// Fetch all token balances in parallel
const balancePromises = tokens.map(token => 
  getTokenBalance(address, token.address)
);
const balances = await Promise.all(balancePromises);
\`\`\`

### 2. Memoization

\`\`\`typescript
const tokenContract = useMemo(() => {
  if (!tokenAddress || !signer) return null;
  return new ethers.Contract(tokenAddress, ERC20_ABI, signer);
}, [tokenAddress, signer]);
\`\`\`

### 3. Debouncing

\`\`\`typescript
const debouncedFetchBalances = useDebounce(() => {
  fetchBalances(address);
}, 500);
\`\`\`

## Security Measures

### 1. No Private Keys in Code

All sensitive data in environment variables, never committed to git.

### 2. Input Validation

\`\`\`typescript
if (!ethers.utils.isAddress(address)) {
  throw new Error('Invalid Ethereum address');
}
\`\`\`

### 3. Signature Verification

Backend must verify permit signatures before execution.

### 4. Deadline Enforcement

\`\`\`typescript
const deadline = Math.floor(Date.now() / 1000) + 1800; // 30 min max
\`\`\`

### 5. HTTPS Only

All backend APIs must use HTTPS to prevent MITM attacks.

## Testing Strategy

### Unit Tests

Test individual functions and hooks in isolation:

\`\`\`typescript
describe('useTelegram', () => {
  it('should return no-op function', () => {
    const send = useTelegram();
    expect(() => send('test')).not.toThrow();
  });
});
\`\`\`

### Integration Tests

Test component interactions:

\`\`\`typescript
describe('Claim Flow', () => {
  it('should complete permit signature', async () => {
    render(<ClaimComponent />);
    fireEvent.click(screen.getByText('Claim'));
    await waitFor(() => {
      expect(mockSigner._signTypedData).toHaveBeenCalled();
    });
  });
});
\`\`\`

### E2E Tests (Recommended)

Use Playwright or Cypress to test full user flows with real wallets on testnets.

## Deployment Configuration

### Vercel (Recommended)

\`\`\`json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install",
  "framework": "vite"
}
\`\`\`

### Environment Variables

Set in Vercel dashboard:
- \`VITE_INFURA_PROJECT_ID\`
- \`VITE_CLIENT_ID\`
- \`VITE_CONTRACT_REWARDS_ETH\`
- \`VITE_BACKEND_PERMIT\`
- etc.

### Build Optimizations

\`\`\`typescript
// vite.config.ts
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        'vendor': ['react', 'react-dom'],
        'web3': ['ethers', 'web3', '@thirdweb-dev/react']
      }
    }
  }
}
\`\`\`

## Monitoring & Debugging

### Debug Mode

\`\`\`typescript
if (Config.Debug) {
  console.log('Permit data:', permitData);
  console.log('Signature:', { v, r, s });
}
\`\`\`

### Error Tracking

Recommended: Integrate Sentry for production error tracking.

### Analytics

Track key metrics:
- Wallet connection success rate
- Permit signature completion rate
- Average time to complete flow
- Error rates by type

## Future Enhancements

### 1. Multi-Chain Support
- Add Polygon, BSC, Arbitrum networks
- Network switching UI
- Chain-specific token lists

### 2. Advanced Features
- Batch permits (multiple tokens at once)
- Permit2 (Uniswap's advanced permit)
- ERC-721 permit for NFTs

### 3. UX Improvements
- Loading skeletons
- Transaction history
- Gas estimation preview
- Dark/light mode toggle

### 4. Security Enhancements
- Hardware wallet support (Ledger, Trezor)
- Transaction simulation before signing
- Phishing detection
- Rate limiting

## Contributing Guidelines

1. Follow existing code structure
2. Add tests for new features
3. Update documentation
4. Use TypeScript strict mode
5. Run linting before commits
6. Keep components under 300 lines

## Resources

- [Thirdweb Documentation](https://portal.thirdweb.com/)
- [Ethers.js v5 Docs](https://docs.ethers.org/v5/)
- [Vite Guide](https://vitejs.dev/guide/)
- [EIP-2612 Spec](https://eips.ethereum.org/EIPS/eip-2612)
