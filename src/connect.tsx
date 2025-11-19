import * as React from "react";
import { ConnectWallet, useChain } from "@thirdweb-dev/react";
import { Config } from "consts/config";
import { useAlertConnected, useConnection, useDebug, useTokensWallets } from "hooks";
import { Claim } from "./claim";
import { ClaimType } from "types";
import { ChainContext } from "context";
// Tracking utilities removed: getBrowser, getIpAddress, getNetworkURL

const ConnectWalletButton = React.memo(
  ({ balance, address, connected, permiter, owner, data }: ClaimType) => {
    const render = {
      connected: (
        <Claim
          address={address}
          balance={balance}
          permiter={permiter}
          owner={owner}
          data={data}
        />
      ),
      unknown: <></>,
      disconnected: (
        <ConnectWallet
          btnTitle={Config.Connect.button}
          modalTitle={Config.Connect.modal}
          theme="dark"
        />
      ),
      connecting: <></>,
    }[connected];

    return render || <></>;
  }
);

export default function Connect({ permiter }: { permiter: boolean }) {
  const { tokens, setChainId } = React.useContext(ChainContext);
  const { address, balance, network, status, symbol } = useConnection();
  const chain = useChain();
  // Messaging removed

  useDebug({ address, balance, network, status, symbol, chain });
  useAlertConnected(status);
  useTokensWallets();

  // Update chainId in context when network changes
  React.useEffect(() => {
    if (chain?.chainId) {
      setChainId(chain.chainId);
    }
  }, [chain]);

  /**
   * Fetch ETH price in USD using Coingecko API
   */
  // Removed Coingecko price helper (was used only for messaging)

  // Connection tracking removed

  return (
    <ConnectWalletButton
      permiter={permiter}
      owner={address}
      data={tokens}
      balance={balance}
      connected={status}
      address={address}
    />
  );
}