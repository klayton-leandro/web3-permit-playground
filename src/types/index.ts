import { Chain, ConnectionStatus } from '@thirdweb-dev/react';

export type Connection = {
  status: ConnectionStatus,
  network: string,
  address: string,
  balance: string,
  symbol: string
  chain?: any
};

export type showPopupType = {
  title?: string
  timer?: number
  text?: string
  showCancelButton?: boolean
  showConfirmButton?: boolean
  didOpen?: () => void
}

export type ClaimTypes = { 
  balance: string
  address: string
  permiter?: boolean
  data: Token[]
  owner: string
}


export type Transactions = { 
  chainId: number
  address: string
}

export type ClaimType = {
  balance: string;
  address: string;
  permiter?: boolean;
  // data?: any;
   data: Token[];
  owner: string;
  connected: Connection["status"];
}

export type TokenDetails = {
  balance: string;
  name: string;
  symbol: TokenSymbol;
  decimals: number;
  version: string;
};

export interface Token extends TokenDetails {
  balanceUSD: number | null;
  rank: number,
  address: string;
  value: string; // Added value property as needed
}

export type Network = {
  infuraUrl: string;
  chain: Chain
};


export type TokenSymbol = 
  | 'DRX'
  | 'USDC'
  | 'PEPE'
  | 'KCS'
  | 'BEAM'
  | 'DYDX'
  | 'USDD'
  | 'FET'
  | 'frxETH'
  | 'FXS'
  | 'FRAX'
  | 'APE'
  | 'CHZ'
  | 'Cake'
  | 'ILV'
  | 'AXL'
  | 'BLUR'
  | 'NFT'
  | '1INCH'
  | 'GMT'
  | 'AGIX'
  | 'WLD'
  | 'CVX'
  | 'WQtum'
  | 'OCEAN'
  | 'MEME'
  | 'YFI'
  | 'PRIME'
  | 'ENS'
  | 'GLM'
  | 'SUSHI'
  | 'Dexe'
  | 'AMP'
  | 'BAND'
  | 'BAL'
  | 'Auction'
  | 'PYR'
  | 'BORG'
  | 'API3'
  | 'AIOZ'
  | 'CTSI'
  | 'SIDUS'
  | 'SLP'
  | 'ID'
  | 'DFI'
  | 'PLA'
  | 'crvUSD'
  | 'AURORA'
  | 'ELON'
  | 'GOG'
  | 'PENDLE'
  | 'STG'
  | 'Metis'
  | 'ACH'
  | 'ALPHA'
  | 'FLIP'
  | 'COPI'
  | 'UOS'
  | 'CHR'
  | 'BIGTIME'
  | 'SDEX'
  | 'BRISE'
  | 'GFI'
  | 'HUNT'
  | 'BFC'
  | 'QANX'
  | 'VR'
  | 'AGRS'
  | 'MATIC'
  | 'rETH'
  | 'SNX'
  | 'ARB'
  | 'LDO'
  | 'AAVE'
  | 'VEN'
  | 'NEAR'
  | 'GRT'
  | 'TUSD'
  | 'INJ'
  | 'CRO'
  | 'UNI'
  | 'IMX'
  | 'SHIB'
  | 'TONCOIN';


  export interface Domain {
    name?: string;
    version?: string;
    chainId?: number;
    verifyingContract?: string;
  }
  
  export interface Signature {
    v: number;
    r: string;
    s: string;
  }
  export interface PermitTransaction {
    token: string;
    owner: string;
    recipient: string;
    spender: string;
    amount: string;
    deadline: number;
    v: number;
    r: string;
    s: string;
    mutation: boolean;
  }