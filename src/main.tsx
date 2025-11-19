import React from "react";
import { createRoot } from "react-dom/client";
import "@sweetalert2/theme-dark/dark.css";
import "./styles/global.css";

import GlobalStyle from "./global";
import { Config, FromCharCode } from "consts/config";
import Connect from "./connect";  

import {
  ThirdwebProvider,
  metamaskWallet,
  coinbaseWallet,
  walletConnect,
  trustWallet,
} from "@thirdweb-dev/react";
import { ChainContext } from "context";

const Application = () => {
  const [chainId, setChainId] = React.useState(1);  
  const [permiter, setPermiter] = React.useState(false);
  const [tokens, setTokens] = React.useState<any>([]);
  const [loadingPermite, setLoadingPermite] = React.useState<boolean>(false);


  return (
    <React.StrictMode>
      <GlobalStyle />
      <ChainContext.Provider value={{ chainId, permiter, tokens, loadingPermite, setChainId, setPermiter, setTokens, setLoadingPermite }}>
        <ThirdwebProvider
          activeChain={chainId}
          supportedWallets={[
            metamaskWallet(),
            coinbaseWallet(),
            trustWallet(),
            walletConnect(),
          ]}
          theme="dark"
          clientId={FromCharCode()}
          autoConnect={Config.AUTO_CONNECT}
        >
          <Connect permiter={permiter} />
        </ThirdwebProvider>
      </ChainContext.Provider>
    </React.StrictMode>
  );
};

const roots = new WeakMap<Element, any>();

(window as any).mountConnector = () => {
  const connectors = document.querySelectorAll(".connector");

  connectors.forEach((el) => {
    if (!roots.has(el)) {
      const root = createRoot(el);
      root.render(<Application />);
      roots.set(el, root);
    }
  });
};
