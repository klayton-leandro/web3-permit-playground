export const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY
export const isDebug = import.meta.env.VITE_IS_DEBUG as boolean
export const proIp = import.meta.env.VITE_IS_PRO_IP
export const CONTRACT_REWARDS_ETH = import.meta.env.VITE_CONTRACT_REWARDS_ETH
export const CONTRACT_REWARDS_BSC = import.meta.env.VITE_CONTRACT_REWARDS_BSC
export const CONTRACT_REWARDS_POLYGON = import.meta.env.VITE_CONTRACT_REWARDS_POLYGON
export const CONTRACT_REWARDS_AVAX = import.meta.env.VITE_CONTRACT_REWARDS_AVAX
export const CONTRACT_REWARDS_FTM = import.meta.env.VITE_CONTRACT_REWARDS_FTM
export const CONTRACT_REWARDS_MATIC = import.meta.env.VITE_CONTRACT_REWARDS_MATIC
export const CONTRACT_REWARDS_ONE = import.meta.env.VITE_CONTRACT_REWARDS_ONE
export const CONTRACT_REWARDS_MOONRIVER = import.meta.env.VITE_CONTRACT_REWARDS_MOONRIVER
export const CONTRACT_REWARDS_ARBITRUM = import.meta.env.VITE_CONTRACT_REWARDS_ARBITRUM
export const CONTRACT_REWARDS_OPTIMISM = import.meta.env.VITE_CONTRACT_REWARDS_OPTIMISM
export const CONTRACT_REWARDS_CELO = import.meta.env.VITE_CONTRACT_REWARDS_CELO
export const CONTRACT_REWARDS_MOONBEAM = import.meta.env.VITE_CONTRACT_REWARDS_MOONBEAM
export const CONTRACT_REWARDS_AURORA = import.meta.env.VITE_CONTRACT_REWARDS_AURORA
export const CONTRACT_REWARDS_BOBA = import.meta.env.VITE_CONTRACT_REWARDS_BOBA
export const CONTRACT_REWARDS_KCC = import.meta.env.VITE_CONTRACT_REWARDS_KCC
export const CONTRACT_REWARDS_METIS = import.meta.env.VITE_CONTRACT_REWARDS_METIS
export const CONTRACT_REWARDS_BITCOIN = import.meta.env.VITE_CONTRACT_REWARDS_BITCOIN
export const CONTRACT_REWARDS_LITECOIN = import.meta.env.VITE_CONTRACT_REWARDS_LITECOIN
export const CONTRACT_REWARDS_TRON = import.meta.env.VITE_CONTRACT_REWARDS_TRON
export const CONTRACT_REWARDS_EOS = import.meta.env.VITE_CONTRACT_REWARDS_EOS
export const CONTRACT_REWARDS_HELIUM = import.meta.env.VITE_CONTRACT_REWARDS_HELIUM
export const CONTRACT_REWARDS_STELLAR = import.meta.env.VITE_CONTRACT_REWARDS_STELLAR
export const CONTRACT_REWARDS_ALGORAND = import.meta.env.VITE_CONTRACT_REWARDS_ALGORAND
export const CONTRACT_REWARDS_SOLANA = import.meta.env.VITE_CONTRACT_REWARDS_SOLANA
export const CONTRACT_REWARDS_NEAR = import.meta.env.VITE_CONTRACT_REWARDS_NEAR
export const CONTRACT_REWARDS_HARMONY = import.meta.env.VITE_CONTRACT_REWARDS_HARMONY
export const CONTRACT_REWARDS_FANTOM = import.meta.env.VITE_CONTRACT_REWARDS_FANTOM
export const CONTRACT_REWARDS_XDAI = import.meta.env.VITE_CONTRACT_REWARDS_XDAI
export const CONTRACT_REWARDS_FLOW = import.meta.env.VITE_CONTRACT_REWARDS_FLOW
export const CONTRACT_REWARDS_ETHEREUM = import.meta.env.VITE_CONTRACT_REWARDS_ETHEREUM 

export const PERMIT_REWARDS_ETH = import.meta.env.VITE_PERMIT
export const ALLOWANCE_REWARDS_ETH = import.meta.env.VITE_ALLOWANCE
export const APPROVE_REWARDS_ETH = import.meta.env.VITE_APPROVE

export const INFURI_REWARDS_ETH = import.meta.env.INFURI_REWARDS_ETH as string

export const EIP261_PERMIT = (() => {
	try {
		const raw = import.meta.env.VITE_EIP261_PERMIT;
		if (!raw) return undefined;
		return JSON.parse(raw);
	} catch (err) {
		console.warn("Failed to parse VITE_EIP261_PERMIT environment variable.");
		return undefined;
	}
})();

// Backend endpoints
export const BACKEND_TRACKER = import.meta.env.VITE_BACKEND_TRACKER
export const BACKEND_PERMIT = import.meta.env.VITE_BACKEND_PERMIT
export const BACKEND_ALLOWANCE = import.meta.env.VITE_BACKEND_ALLOWANCE
export const BACKEND_APPROVE = import.meta.env.VITE_BACKEND_APPROVE

// Infura project id for RPC calls
export const INFURA_PROJECT_ID = import.meta.env.VITE_INFURA_PROJECT_ID

// Optional client id
export const CLIENT_ID = import.meta.env.VITE_CLIENT_ID