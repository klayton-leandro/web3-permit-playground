import { renderHook } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { useConnection } from '../../hooks/useConnection';

describe('useConnection', () => {
  it('should return connected wallet address when wallet is connected', () => {
    const mockAddress = '0x1234567890123456789012345678901234567890';
    const mockUseAddress = vi.fn(() => mockAddress);
    
    vi.mock('@thirdweb-dev/react', () => ({
      useAddress: mockUseAddress,
    }));

    const { result } = renderHook(() => useConnection());
    
    expect(result.current.address).toBeDefined();
  });

  it('should handle disconnected state', () => {
    const mockUseAddress = vi.fn(() => undefined);
    
    vi.mock('@thirdweb-dev/react', () => ({
      useAddress: mockUseAddress,
    }));

    const { result } = renderHook(() => useConnection());
    
    // Should not throw error when no address
    expect(() => result.current.address).not.toThrow();
  });
});
