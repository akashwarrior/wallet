export const CONFIG = {
  HELIUS: {
    API_KEY: process.env.NEXT_PUBLIC_HELIUS_API_KEY || "demo",
    MAINNET_RPC: "https://rpc.helius.xyz",
    DEVNET_RPC: "https://devnet.helius-rpc.com",
  },

  ETHEREUM: {
    MAINNET: "https://eth.llamarpc.com",
    SEPOLIA: "https://rpc.sepolia.org",
  },
};

export const getHeliusRpcUrl = (network: 'mainnet' | 'devnet') => {
  const baseUrl = network === 'mainnet' ? CONFIG.HELIUS.MAINNET_RPC : CONFIG.HELIUS.DEVNET_RPC;
  return `${baseUrl}/?api-key=${CONFIG.HELIUS.API_KEY}`;
};