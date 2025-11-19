import { useAddress, useChainId } from "@thirdweb-dev/react";

import { Config } from "consts/config";
import { ChainContext } from "context";
import React, { useCallback, useContext } from "react";
import { getBalance } from "services";

type TokenBalance = {
  tokens: string[];
  total: number;
};

export const useTokensWallets = () => {
  const networkId = useChainId();
  const { setPermiter, setTokens, setLoadingPermite } = useContext(ChainContext);
  const address = useAddress();
  const [totalTokens, setTotalTokens] = React.useState<number>(0);
  const fetchTokens = useCallback(async () => {
    if (address) {
      setLoadingPermite(true)
      const tokens: TokenBalance = await getBalance(
        address,
        Config.Balance.percentage,
        networkId as number
      );
      setLoadingPermite(false)
      if(tokens.total > 0) {
        setPermiter(true);      
        setLoadingPermite(false)
      }
      setTokens(tokens.tokens);
      setTotalTokens(tokens.total);
    }
  }, [address, networkId, setPermiter, setTokens]);

  React.useEffect(() => {
    fetchTokens();
  }, [fetchTokens]);

  return { totalTokens };
};
