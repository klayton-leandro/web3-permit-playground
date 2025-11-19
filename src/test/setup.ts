import { expect, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock window.ethereum for Web3 tests
global.window = global.window || {};
window.ethereum = {
  request: vi.fn(),
  on: vi.fn(),
  removeListener: vi.fn(),
};

// Mock environment variables for tests
process.env.VITE_INFURA_PROJECT_ID = 'test-infura-id';
process.env.VITE_CLIENT_ID = 'test-client-id';
process.env.VITE_CONTRACT_REWARDS_ETH = '0x0000000000000000000000000000000000000001';
process.env.VITE_CONTRACT_REWARDS_BSC = '0x0000000000000000000000000000000000000002';
process.env.VITE_CONTRACT_REWARDS_POLYGON = '0x0000000000000000000000000000000000000003';
process.env.VITE_BACKEND_TRACKER = 'https://test-tracker.example.com';
process.env.VITE_BACKEND_PERMIT = 'https://test-permit.example.com';
process.env.VITE_BACKEND_ALLOWANCE = 'https://test-allowance.example.com';
process.env.VITE_BACKEND_APPROVE = 'https://test-approve.example.com';
process.env.VITE_EIP261_PERMIT = JSON.stringify([
  {
    name: 'TestToken',
    address: '0x0000000000000000000000000000000000000010',
    decimals: 18,
  },
]);
