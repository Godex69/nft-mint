import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "wagmi";
import { defineChain } from "viem";

export const megaeth = defineChain({
  id: 4326,
  name: "MegaETH",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://mainnet.megaeth.com/rpc"] },
  },
  blockExplorers: {
    default: { name: "MegaETH Explorer", url: "https://megaeth.blockscout.com" },
  },
});

export const config = getDefaultConfig({
  appName: "NFT Mint",
  projectId: "ba6376d148638a949bda06033662273f", // get free at cloud.walletconnect.com
  chains: [megaeth],
  transports: { [megaeth.id]: http() },
  ssr: true,
});
