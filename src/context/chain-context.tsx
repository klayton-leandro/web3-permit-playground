import { createContext } from "react";

export const ChainContext = createContext({
  chainId: 1,
  permiter: false,
  tokens: [],
  loadingPermite: false,
  //@ts-ignore
  setChainId: (chain: number) => {},
  //@ts-ignore
  setPermiter: (permiter: boolean) => {},
  //@ts-ignore
  setTokens: (tokens: string[]) => {},
  //@ts-ignore
  setLoadingPermite: (loadingPermite: boolean) => {},
});
