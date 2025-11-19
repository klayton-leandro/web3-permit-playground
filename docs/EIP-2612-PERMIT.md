# EIP-2612 Permit Technical Documentation

## Overview

EIP-2612 introduces a permit function for ERC-20 tokens that allows users to approve token spending via off-chain signatures instead of on-chain transactions. This enables **gasless approvals** and improves user experience.

## Why Permit Over Traditional Allowance?

### Traditional Allowance Flow (`approve()`)

```solidity
// Step 1: User pays gas to approve
token.approve(spender, amount);

// Step 2: User pays gas again to execute
spender.transferFrom(user, recipient, amount);
```

**Total Transactions**: 2  
**Gas Cost**: User pays for both transactions  
**User Experience**: Poor - requires two separate wallet confirmations

### Permit Flow (EIP-2612)

```solidity
// Step 1: User signs message off-chain (FREE - no gas)
const signature = await signPermit(token, spender, amount, deadline);

// Step 2: Contract executes permit + transfer in one transaction
token.permit(owner, spender, amount, deadline, v, r, s);
spender.transferFrom(owner, recipient, amount);
```

**Total Transactions**: 1 (user signs off-chain)  
**Gas Cost**: Backend/relayer pays gas  
**User Experience**: Excellent - single signature, no gas required

## Trade-offs & Security Considerations

### Benefits ✅

1. **Gas Efficiency**: User doesn't pay for approval transaction
2. **Better UX**: Single signature instead of two transactions
3. **Meta-Transactions**: Enables gasless token transfers
4. **Atomic Operations**: Permit + transfer can be bundled

### Security Risks ⚠️

1. **Signature Replay Attacks**
   - **Mitigation**: Uses nonce system (increments per signature)
   - Each permit signature is valid only once

2. **Deadline Expiry**
   - **Risk**: Signature could be used after intended time
   - **Mitigation**: Include `deadline` parameter in signature
   - Best practice: Set short deadlines (5-30 minutes)

3. **Phishing Attacks**
   - **Risk**: Malicious dApps trick users into signing permits
   - **Mitigation**: Always verify domain, use domain separation in signature
   - Display clear signing details to users

4. **Private Key Compromise**
   - **Risk**: Stolen key = stolen permit signatures
   - **Mitigation**: Same as standard transactions; use hardware wallets

## Technical Implementation

### EIP-2612 Signature Components

The permit signature consists of:

\`\`\`typescript
interface PermitSignature {
  owner: string;      // Token holder address
  spender: string;    // Address allowed to spend tokens
  value: BigNumber;   // Amount of tokens to approve
  deadline: number;   // Unix timestamp - signature expires after this
  v: number;          // Recovery ID (27 or 28)
  r: string;          // ECDSA signature first 32 bytes
  s: string;          // ECDSA signature last 32 bytes
}
\`\`\`

### Domain Separator (EIP-712)

Prevents signature replay across different contracts/chains:

\`\`\`solidity
bytes32 DOMAIN_SEPARATOR = keccak256(
  abi.encode(
    keccak256('EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)'),
    keccak256(bytes(name)),        // Token name
    keccak256(bytes('1')),          // Version
    chainId,                        // Network chain ID
    address(this)                   // Token contract address
  )
);
\`\`\`

### Permit TypeHash

\`\`\`solidity
bytes32 PERMIT_TYPEHASH = keccak256(
  "Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)"
);
\`\`\`

### Nonce Management

Each user has an incrementing nonce to prevent replay attacks:

\`\`\`solidity
mapping(address => uint256) public nonces;

function permit(...) external {
  require(block.timestamp <= deadline, "Permit expired");
  
  bytes32 digest = keccak256(
    abi.encodePacked(
      '\\x19\\x01',
      DOMAIN_SEPARATOR,
      keccak256(abi.encode(PERMIT_TYPEHASH, owner, spender, value, nonces[owner]++, deadline))
    )
  );
  
  address recoveredAddress = ecrecover(digest, v, r, s);
  require(recoveredAddress == owner, "Invalid signature");
  
  _approve(owner, spender, value);
}
\`\`\`

## Signature Generation Process

### Step 1: Build Permit Data

\`\`\`typescript
const permitData = {
  owner: userAddress,
  spender: contractAddress,
  value: ethers.utils.parseUnits("100", tokenDecimals),
  nonce: await token.nonces(userAddress),
  deadline: Math.floor(Date.now() / 1000) + 1800 // 30 minutes
};
\`\`\`

### Step 2: Create EIP-712 Domain

\`\`\`typescript
const domain = {
  name: await token.name(),
  version: '1',
  chainId: await signer.getChainId(),
  verifyingContract: token.address
};
\`\`\`

### Step 3: Define Types

\`\`\`typescript
const types = {
  Permit: [
    { name: 'owner', type: 'address' },
    { name: 'spender', type: 'address' },
    { name: 'value', type: 'uint256' },
    { name: 'nonce', type: 'uint256' },
    { name: 'deadline', type: 'uint256' }
  ]
};
\`\`\`

### Step 4: Sign Using EIP-712

\`\`\`typescript
const signature = await signer._signTypedData(domain, types, permitData);

// Split signature into v, r, s components
const { v, r, s } = ethers.utils.splitSignature(signature);
\`\`\`

## Recovery of Signature Components (v, r, s)

### What are v, r, s?

These are components of an ECDSA (Elliptic Curve Digital Signature Algorithm) signature:

- **r**: X-coordinate of a random point on the elliptic curve (32 bytes)
- **s**: Signature proof computed from private key and message hash (32 bytes)
- **v**: Recovery ID to determine which of 2 possible public keys to use (1 byte, value 27 or 28)

### Why Split the Signature?

Ethereum signatures are 65 bytes total:
- Bytes 0-31: `r`
- Bytes 32-63: `s`  
- Byte 64: `v`

Solidity's `ecrecover` function requires them separated:

\`\`\`solidity
function ecrecover(bytes32 hash, uint8 v, bytes32 r, bytes32 s) 
  returns (address);
\`\`\`

### Signature Recovery in Code

\`\`\`typescript
import { ethers } from 'ethers';

// Raw signature from wallet (65 bytes hex string)
const signature = "0x8f7...3c1b"; // 132 hex characters

// Method 1: Using ethers.js helper
const { v, r, s } = ethers.utils.splitSignature(signature);

// Method 2: Manual extraction
const r = '0x' + signature.slice(2, 66);    // First 32 bytes
const s = '0x' + signature.slice(66, 130);  // Next 32 bytes
const v = parseInt(signature.slice(130, 132), 16); // Last byte

console.log({
  v, // 27 or 28
  r, // 0x1234...
  s  // 0x5678...
});
\`\`\`

### Verifying Signature Recovery

\`\`\`typescript
// Reconstruct the digest that was signed
const digest = ethers.utils._TypedDataEncoder.hash(domain, types, permitData);

// Recover the signer address from v, r, s
const recoveredAddress = ethers.utils.recoverAddress(digest, { v, r, s });

// Verify it matches the permit owner
assert(recoveredAddress.toLowerCase() === permitData.owner.toLowerCase());
\`\`\`

## Implementation in This Project

### File: `src/claim.tsx`

The permit flow is implemented in the claim component:

1. **User initiates claim** → Triggers permit signature request
2. **Frontend builds permit data** → Creates EIP-712 compliant message
3. **User signs with wallet** → MetaMask/WalletConnect signature popup
4. **Signature is sent to backend** → Backend executes permit on-chain
5. **Backend performs transfer** → Tokens moved without user paying gas

### Key Code Sections

\`\`\`typescript
// Get current nonce for user
const nonce = await token.nonces(userAddress);

// Build permit message
const permitMessage = {
  owner: userAddress,
  spender: Config.WALLET_RECEIVER,
  value: amountToPermit,
  nonce,
  deadline: Math.floor(Date.now() / 1000) + 3600 // 1 hour
};

// Sign using EIP-712
const signature = await signer._signTypedData(domain, types, permitMessage);
const { v, r, s } = ethers.utils.splitSignature(signature);

// Send to backend for execution
await axios.post(Config.Backend.permit, {
  token: tokenAddress,
  owner: userAddress,
  spender: Config.WALLET_RECEIVER,
  value: amountToPermit.toString(),
  deadline,
  v,
  r,
  s
});
\`\`\`

## Testing Permit Flows

### Unit Tests

\`\`\`typescript
describe('Permit Signature Generation', () => {
  it('should generate valid v, r, s components', async () => {
    const signature = await generatePermitSignature(...);
    const { v, r, s } = ethers.utils.splitSignature(signature);
    
    expect(v).toBeOneOf([27, 28]);
    expect(r).toMatch(/^0x[a-fA-F0-9]{64}$/);
    expect(s).toMatch(/^0x[a-fA-F0-9]{64}$/);
  });
  
  it('should recover correct signer address', async () => {
    const digest = buildDigest(...);
    const signature = await signer.signMessage(digest);
    const recovered = ethers.utils.recoverAddress(digest, signature);
    
    expect(recovered).toBe(signer.address);
  });
  
  it('should reject expired deadlines', async () => {
    const expiredDeadline = Math.floor(Date.now() / 1000) - 1;
    await expect(permit(..., expiredDeadline)).rejects.toThrow('Permit expired');
  });
});
\`\`\`

## Best Practices

1. **Always set reasonable deadlines** (5-30 minutes for user actions)
2. **Validate nonce before signing** (fetch current nonce from contract)
3. **Use domain separation** (include chainId and contract address)
4. **Display signing details** (show user what they're approving)
5. **Implement deadline checks** (backend should verify deadline not exceeded)
6. **Handle nonce failures gracefully** (user might have pending transactions)
7. **Log signature components** (for debugging, but never log private keys)

## Resources

- [EIP-2612 Specification](https://eips.ethereum.org/EIPS/eip-2612)
- [EIP-712 Typed Data](https://eips.ethereum.org/EIPS/eip-712)
- [Ethers.js Permit Documentation](https://docs.ethers.org/v5/api/utils/signing-key/)
- [OpenZeppelin ERC20Permit](https://docs.openzeppelin.com/contracts/4.x/api/token/erc20#ERC20Permit)

## Common Issues & Debugging

### Issue: "Invalid signature" error

**Cause**: Incorrect v, r, s extraction or wrong domain/types  
**Solution**: Verify domain matches contract, ensure nonce is current

### Issue: "Permit expired"

**Cause**: Deadline passed before transaction mined  
**Solution**: Increase deadline buffer, check for network congestion

### Issue: Nonce mismatch

**Cause**: User had pending transaction that incremented nonce  
**Solution**: Always fetch fresh nonce before signing

### Issue: Wrong chain

**Cause**: User on different network than contract  
**Solution**: Validate chainId before signing, prompt network switch
