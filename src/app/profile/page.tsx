"use client";

import { useAccount, useReadContract, useReadContracts } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import Link from "next/link";
import { megaeth } from "@/config/wagmi";
import { CONTRACT, getImageUrl } from "@/config/contract";
import ABI from "@/abi/NFTCollection.json";

function OwnedNFTCard({ tokenId }: { tokenId: number }) {
  return (
    <div className="bg-gray-900 border border-indigo-800 rounded-xl overflow-hidden hover:border-indigo-500 transition">
      <div className="relative h-44 bg-gradient-to-br from-indigo-900 to-purple-900">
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
        <a
          href={`https://megaeth.blockscout.com/token/${CONTRACT}/instance/${tokenId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-400 text-xs hover:underline mt-1 block"
        >
          View on Explorer →
        </a>
      </div>
    </div>
  );
}

function OwnedNFTGrid({ address, totalMinted }: { address: string; totalMinted: number }) {
  const contracts = Array.from({ length: totalMinted }, (_, i) => ({
    address: CONTRACT as `0x${string}`,
    abi: ABI,
    functionName: "ownerOf",
    args: [BigInt(i)],
    chainId: megaeth.id,
  }));

  const { data: owners, isLoading } = useReadContracts({
    contracts,
    query: { enabled: totalMinted > 0 },
  } as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  if (isLoading || !owners) return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl h-56 animate-pulse" />
      ))}
    </div>
  );

  const ownedIds = (owners as { result: unknown }[])
    .map((r, i) => ({ id: i, owner: r.result as string | undefined }))
    .filter(({ owner }) => owner?.toLowerCase() === address.toLowerCase())
    .map(({ id }) => id);

  if (ownedIds.length === 0) return (
    <div className="text-center py-16 text-gray-600">
      <p>No NFTs found. Try refreshing.</p>
    </div>
  );

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {ownedIds.map((id) => (
        <OwnedNFTCard key={id} tokenId={id} />
      ))}
    </div>
  );
}

export default function Profile() {
  const { address, isConnected } = useAccount();

  const { data: balance } = useReadContract({
    address: CONTRACT,
    abi: ABI,
    functionName: "balanceOf",
    args: [address!],
    chainId: megaeth.id,
    query: { enabled: !!address },
  });

  const { data: totalSupply } = useReadContract({
    address: CONTRACT,
    abi: ABI,
    functionName: "totalSupply",
    chainId: megaeth.id,
  });

  const minted = totalSupply ? Number(totalSupply) : 0;
  const userCount = balance ? Number(balance) : 0;

  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <h1 className="text-xl font-bold text-indigo-400">🐰 Quantum Rabbits</h1>
          <div className="hidden md:flex gap-6 text-sm text-gray-400">
            <Link href="/" className="hover:text-white transition">Mint</Link>
            <Link href="/gallery" className="hover:text-white transition">Gallery</Link>
            <Link href="/profile" className="text-white">My NFTs</Link>
          </div>
        </div>
        <ConnectButton />
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {!isConnected ? (
          <div className="text-center py-24">
            <p className="text-gray-400 text-lg mb-6">Connect your wallet to view your NFTs</p>
            <ConnectButton />
          </div>
        ) : (
          <>
            {/* Profile Header */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-8 flex items-center gap-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-2xl font-bold">
                {address?.slice(2, 4).toUpperCase()}
              </div>
              <div>
                <p className="text-white font-semibold text-lg">
                  {address?.slice(0, 6)}...{address?.slice(-4)}
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  {userCount} Quantum Rabbit{userCount !== 1 ? "s" : ""} owned
                </p>
              </div>
              <a
                href={`https://megaeth.blockscout.com/address/${address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto text-indigo-400 text-sm hover:underline"
              >
                View on Explorer →
              </a>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: "NFTs Owned", value: userCount },
                { label: "Total Minted", value: minted },
                { label: "Collection", value: "NFTC" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center"
                >
                  <p className="text-2xl font-bold text-indigo-400">{s.value}</p>
                  <p className="text-gray-500 text-sm mt-1">{s.label}</p>
                </div>
              ))}
            </div>

            {/* NFT Grid */}
            <h3 className="text-xl font-bold mb-4">Your Quantum Rabbits</h3>
            {userCount === 0 ? (
              <div className="text-center py-16 text-gray-600">
                <p>You don&apos;t own any NFTs yet.</p>
                <Link href="/" className="text-indigo-400 hover:underline mt-2 block">
                  Mint one now →
                </Link>
              </div>
            ) : (
              <OwnedNFTGrid address={address!} totalMinted={minted} />
            )}
          </>
        )}
      </div>
    </main>
  );
}
