"use client";

import { useReadContract } from "wagmi";
import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { megaeth } from "@/config/wagmi";
import { CONTRACT, getImageUrl } from "@/config/contract";
import ABI from "@/abi/NFTCollection.json";

function NFTCard({ tokenId }: { tokenId: number }) {
  const { data: owner, isLoading } = useReadContract({
    address: CONTRACT, abi: ABI, functionName: "ownerOf",
    args: [BigInt(tokenId)], chainId: megaeth.id,
  });

  const ownerStr = isLoading
    ? "Loading..."
    : owner
    ? `${(owner as string).slice(0, 6)}...${(owner as string).slice(-4)}`
    : "Unknown";

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-indigo-500 transition group cursor-pointer">
      <div className="relative h-48 bg-gradient-to-br from-indigo-900 to-purple-900 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={getImageUrl(tokenId)}
          alt={`NFT #${tokenId + 1}`}
          className="w-full h-full object-cover"
          onError={(e) => { e.currentTarget.style.display = "none"; }}
        />
        <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
          #{tokenId + 1}
        </div>
      </div>
      <div className="p-3">
        <p className="text-white font-semibold text-sm">Quantum Rabbit #{tokenId + 1}</p>
        <p className="text-gray-500 text-xs mt-1 truncate">Owner: {ownerStr}</p>
        <a
          href={`https://megaeth.blockscout.com/token/${CONTRACT}/instance/${tokenId}`}
          target="_blank" rel="noopener noreferrer"
          className="text-indigo-400 text-xs hover:underline mt-2 block"
        >
          View on Explorer →
        </a>
      </div>
    </div>
  );
}

export default function Gallery() {
  const { isConnected } = useAccount();

  const { data: totalSupply } = useReadContract({
    address: CONTRACT, abi: ABI, functionName: "totalSupply", chainId: megaeth.id,
  });

  const minted = totalSupply ? Number(totalSupply) : 0;
  const tokenIds = Array.from({ length: minted }, (_, i) => i);

  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <h1 className="text-xl font-bold text-indigo-400">🐰 Quantum Rabbits</h1>
          <div className="hidden md:flex gap-6 text-sm text-gray-400">
            <Link href="/" className="hover:text-white transition">Mint</Link>
            <Link href="/gallery" className="text-white">Gallery</Link>
            {isConnected && <Link href="/profile" className="hover:text-white transition">My NFTs</Link>}
          </div>
        </div>
        <ConnectButton />
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Gallery</h2>
          <p className="text-gray-400 mt-1">{minted} Quantum Rabbits minted so far</p>
        </div>

        {minted === 0 ? (
          <div className="text-center py-24 text-gray-600">
            <p className="text-lg">No NFTs minted yet.</p>
            <Link href="/" className="text-indigo-400 hover:underline mt-2 block">Be the first to mint →</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {tokenIds.map((id) => <NFTCard key={id} tokenId={id} />)}
          </div>
        )}
      </div>
    </main>
  );
}
