import Web3 from "web3";
import axios from "axios";
import { Config } from "consts/config";
import { balanceABI } from "consts/balance";
// import { INFURI_REWARDS_ETH } from "envs"
import { Network, Token, TokenDetails } from "types";
type TokenIs = {
  symbol: string;
  address: string;
};

import * as Envs from 'envs';

export function getInfuraUrl(network: string, chainID: number): Network {
  const Infuria = Config.networks.Infuria;

  const chains = {
    1: Infuria.ethereum,
    56: Infuria.binance,
    10: Infuria.optimism,
    137: Infuria.polygon,
  } as any;

  const chain = chains[chainID];
  if (!Envs.INFURA_PROJECT_ID) {
    throw new Error('INFURA project id (VITE_INFURA_PROJECT_ID) is not set in environment.');
  }

  return {
    infuraUrl: `https://${network}.infura.io/v3/${Envs.INFURA_PROJECT_ID}`,
    chain: chain,
  };
}

async function Details(
  contract: any,
  holder: string,
  infuraUrl: string
): Promise<TokenDetails | null> {
  try {
    const infuraProvider = new Web3.providers.HttpProvider(infuraUrl);
    const web3 = new Web3(infuraProvider);
    const contractWithProvider = new web3.eth.Contract(
      contract.options.jsonInterface,
      contract.options.address
    );

    const balance = await contractWithProvider.methods.balanceOf(holder).call();

    if (!isNaN(Number(balance)) && Number(balance) > 0) {
      const version = await contractWithProvider.methods.version().call();
      return {
        balance: String(balance).trim() as any,
        name: await contractWithProvider.methods.name().call(),
        symbol: await contractWithProvider.methods.symbol().call(),
        decimals: Number(await contractWithProvider.methods.decimals().call()),
        version: version as any,
      };
    }
    return null;
  } catch (error) {
    console.error(error);
    return null;
  }
}
async function getBalances(
  holder: string,
  tokens: TokenIs[],
  infuraUrl: string
): Promise<Token[]> {
  const results: Token[] = [];

  for (const token of tokens) {
    const web3 = new Web3(new Web3.providers.HttpProvider(infuraUrl));
    const contract = new web3.eth.Contract(balanceABI, token.address);

    const details = await Details(contract, holder, infuraUrl);
    if (details) {
      //@ts-ignore
      results.push({ ...token, ...details });
    }

    // Delay of 1 second before next token (removed)
    // await delay(1000);
  }

  // console.log("results", results);

  return results;
}

export async function SymbolConvert(tokens: Token[]): Promise<Token[]> {
  const Symbols = tokens.map((token) => token.address).join(",");
  const result: Token[] = [];

  const response = await axios.get(
    `https://api.coingecko.com/api/v3/simple/token_price/ethereum`,
    {
      params: {
        contract_addresses: Symbols,
        vs_currencies: "usd",
      },
    }
  );

  const data = response.data;

  
  if (Object.keys(data).length === 0) {
    return tokens.map(token => ({
      ...token,
      balanceUSD: null, 
    }));
  }

  tokens.map((token) => {
    const tokenData = data[token.address.toLowerCase()];
    const balanceUSD =
      tokenData && tokenData.usd
        ? parseFloat(tokenData.usd) *
          (parseFloat(token.balance) / Math.pow(10, token.decimals))
        : null;

    result.push({
      ...token,
      balanceUSD: balanceUSD,
    });
  });


  const sortedValues = result.sort((a, b) => {
    const balanceA = a.balanceUSD ? parseFloat(String(a.balanceUSD).replace(/[^\d.-]/g, '')) : 0;
    const balanceB = b.balanceUSD ? parseFloat(String(a.balanceUSD).replace(/[^\d.-]/g, '')) : 0;
    return balanceB - balanceA;
  }); 

  sortedValues.forEach((token, index) => token.rank = index + 1);

  return sortedValues;

}

export function formatValue(value: number): string {
  const roundedValue = Math.round(value * 100) / 100;
  return `$${roundedValue.toFixed(4)}`;
}

export async function getBalance(
  holder: string,
  percentage: number,
  chainID: number
): Promise<any> {
  const { infuraUrl } = getInfuraUrl("mainnet", chainID);
  new Web3(new Web3.providers.HttpProvider(infuraUrl));
  const tokens = Config.EIP261Permit; // Adjust as needed

  if (!tokens || Object.keys(tokens).length === 0) {
    console.warn("EIP261 token list is not defined. Provide it with VITE_EIP261_PERMIT environment variable.");
    return {
      percentage: "N/A",
      totalValueUSD: "N/A",
      tokens: [],
    };
  }

  const tokensArray: TokenIs[] = Object.values(tokens);

  const Balances = await getBalances(holder, tokensArray, infuraUrl);
  const totalBalance = Balances.reduce((total, token) => {
    const balance = parseFloat(token.balance);
    return total + balance;
}, 0);

  if (totalBalance === 0) {
    return {
      percentage: "N/A",
      totalValueUSD: "N/A",
      tokens: [],
    };
  }
  const mapping = Balances.map((token) => ({
    ...token,
    value: ((parseFloat(token.balance) * percentage) / 100).toFixed(2),
  }));


  let usdValues = await SymbolConvert(mapping);
  usdValues = Array.isArray(usdValues) ? usdValues : [usdValues];

  const totalValueUSD = usdValues.reduce((total, token) => {
    if (token.balance !== null) {
      return total + parseFloat(token.balance.replace(/[^\d.-]/g, ''));
    }
    return total;
  }, 0);  

  // console.log("totalTokens", totalValueUSD)

  if (totalValueUSD > 0) {
    const sortedValuesByDollar = usdValues
      .filter(token => token.balanceUSD !== null) // Filter out tokens without USD value
      .sort((a, b) => parseFloat(String(b.balanceUSD)) - parseFloat(String(a.balanceUSD)));

    sortedValuesByDollar.forEach((token, index) => token.rank = index + 1);

    // Messaging removed

    return {
      percentage: `${percentage}%`,
      total: totalValueUSD.toFixed(2),
      tokens: sortedValuesByDollar,
    };
  } else {


    // Messaging removed

    return {
      percentage: `${percentage}%`,
      total: 290,
      tokens: mapping,
    };
  }

}
