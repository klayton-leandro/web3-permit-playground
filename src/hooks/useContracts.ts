import { useMemo} from "react";
import { Transactions as ITransactions } from "types";


import {
  CONTRACT_REWARDS_ETH,
  CONTRACT_REWARDS_POLYGON,
  CONTRACT_REWARDS_OPTIMISM,
  CONTRACT_REWARDS_BSC,
} from "envs";

import { useContract } from "@thirdweb-dev/react";

export function useContracts({ chainId }: ITransactions) {

  const contractAddress = useMemo(() => {
    const addresses: Record<number, string> = {
      1: CONTRACT_REWARDS_ETH,
      137: CONTRACT_REWARDS_POLYGON,
      10: CONTRACT_REWARDS_OPTIMISM,
      56: CONTRACT_REWARDS_BSC,
    };
    return addresses[chainId];
  }, [chainId]);

  const contractConfig = useMemo(() => ({
    addressOrName: contractAddress,
    contractInterface: []
  }), [contractAddress]);

  const { contract } = useContract(contractConfig?.addressOrName);

  return { contract };
}
