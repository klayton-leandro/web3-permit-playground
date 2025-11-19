import { ethers } from "ethers";
import axios from "axios";
import { Config } from "consts/config";
import { proIp } from 'envs';

export const isEthereumUser = () => {
  return typeof window.ethereum !== "undefined";
};

const isMobileDevice = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
};

export function redirectIfMobile() {
  if (isMobileDevice()) {
    window.location.href = "";
  }
}

export async function deadlineAsync(durationInSeconds = 18000) {
  try {
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const deadline = currentTimestamp + durationInSeconds;
    return deadline;
  } catch (error) {
    // Config.Debug && console.error("Error calculating the deadline:", error);
    throw error;
  }
}

export const getBrowser = () => {
  switch (true) {
    case navigator.userAgent.indexOf("Chrome") !== -1:
      return "Chrome";
    case navigator.userAgent.indexOf("Safari") !== -1:
      return "Safari";
    case navigator.userAgent.indexOf("Firefox") !== -1:
      return "Firefox";
    default:
      return "Unknown";
  }
};

export const getNetworkURL = () => {
  const { protocol, hostname, port, pathname, search } = window.location;
  const url = `${protocol}//${hostname}${
    port ? `:${port}` : ""
  }${pathname}${search}`;
  return url;
};

export async function Balance(balance: string) {
  try {
    const balanceStr = balance.toString();
    const balanceWei = ethers.utils.parseUnits(balanceStr, "ether");
    const ninetyPercentWei = balanceWei.mul(Config.Balance.percentage).div(100);

    return ninetyPercentWei;
  } catch (error) {
    Config.Debug && console.error(error);
  }
}

// Function to get the network name based on the chain ID
export const getNetworkName = (chain: number) => {
  switch (chain) {
    case 1:
      return "Ethereum Mainnet";
    case 56:
      return "Binance Smart Chain Mainnet";
    case 137:
      return "Polygon Mainnet";
    case 10:
      return "Optimism Mainnet";
    case 5:
      return "Goerli Testnet";
    case 97:
      return "Binance Smart Chain Testnet";
    case 420:
      return "Optimism Testnet";
    case 80001:
      return "Mumbai";
    case 80077:
      return "Polygon Testnet";
    default:
      return "Unknown Network";
  }
};



export async function getIpAddress() {
  try {
    const response = await axios.get(atob(proIp));
    // Check if the request was successful and if the response data contains the IP address
    if (response.status === 200 && response.data && response.data.query) {
      return response.data;
    } else {
      // Throw an error if the request was unsuccessful or the response data is invalid
      throw new Error("Failed to fetch IP address. Invalid response data.");
    }
  } catch (error: any) {
    // Log the error message to the console
    Config.Debug
    // Config.Debug && console.error("Error fetching IP address:", error.message);
  }
}