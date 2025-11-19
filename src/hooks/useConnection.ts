import * as React from "react";
import {
  NATIVE_TOKEN_ADDRESS,
  useAddress,
  useBalance,
  useChainId,
  useConnectionStatus,
} from "@thirdweb-dev/react";
import { getNetworkName } from "utils/utils";
import { Connection } from "types";

export const useConnection = (): Connection => {
  const status = useConnectionStatus();
  const networkId = useChainId();
  const address = useAddress();
  const { data: balanceData, isLoading: balanceLoading } = useBalance(NATIVE_TOKEN_ADDRESS);

  const network = React.useMemo(() => getNetworkName(networkId || 0), [networkId]);

  const connectionInfo: Connection = React.useMemo(() => ({
    status,
    network,
    address: address ?? "",
    balance: !balanceLoading && balanceData?.displayValue ? balanceData.displayValue : "0",
    symbol: !balanceLoading && balanceData?.symbol ? balanceData.symbol : "",
  }), [status, network, address, balanceLoading, balanceData]);
  return connectionInfo;
};
