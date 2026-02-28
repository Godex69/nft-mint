"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import Link from "next/link";
import MintCard from "@/components/MintCard";

export default function Home() {
  const { isConnected } = useAccount();

  return (
    <main className="min-h-screen bg-gray-950 text-white">

      {/* Navbar */}
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <h1 className="text-xl font-bold text-indigo-400">⬡ NFT Collection</h1>
          <div className="hidden md:flex gap-6 text-sm text-gray-400">
            <Link href="/" className="hover:text-white transition">Mint</Link>
            <Link href="/gallery" className="hover:text-white transition">Gallery</Link>
            {isConnected && (
              <Link href="/profile" className="hover:text-white transition">My NFTs</Link>
            )}
          </div>
        </div>
        <ConnectButton />
      </nav>

      {/* Hero */}
      <div className="text-center py-16 px-4">
        <p className="text-indigo-400 text-sm font-semibold uppercase tracking-widest mb-3">MegaETH Network</p>
        <h2 className="text-5xl font-extrabold mb-4 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
          NFT Collection
        </h2>
        <p className="text-gray-400 max-w-md mx-auto mb-10">
          A limited collection of unique NFTs minted on MegaETH. Own a piece of the future.
        </p>

        {/* Mint Card */}
        <div className="flex justify-center">
          <MintCard />
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-800 text-center text-gray-600 text-xs py-6">
        Contract:{" "}
        <a
          href="https://megaeth.blockscout.com/address/0xd270932D150425784797CF043db7Bf46aC78E62D"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-gray-400"
        >
          0xc790...aa30
        </a>
      </footer>
    </main>
  );
}
