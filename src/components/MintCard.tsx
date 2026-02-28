"use client";

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatEther } from "viem";
import { useState, useEffect } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { megaeth } from "@/config/wagmi";
import { CONTRACT, getImageUrl } from "@/config/contract";
import ABI from "@/abi/NFTCollection.json";

function NFTSlider({ minted }: { minted: number }) {
  const [current, setCurrent] = useState(0);
  const count = Math.min(minted, 5);
  const ids = Array.from({ length: count }, (_, i) => i);

  useEffect(() => {
    if (count <= 1) return;
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % count);
    }, 1800);
    return () => clearInterval(interval);
  }, [count]);

  if (count === 0) return (
    <div className="w-full aspect-square bg-gradient-to-br from-indigo-900 to-purple-900 rounded-xl flex items-center justify-center mb-6 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20"
        style={{ backgroundImage: "radial-gradient(circle at 50% 50%, #6366f1 0%, transparent 70%)" }} />
      <div className="flex flex-col items-center gap-2 text-indigo-300 z-10">
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span className="text-sm font-medium">NFT Collection</span>
      </div>
    </div>
  );

  return (
    <div className="w-full aspect-square rounded-xl mb-6 relative overflow-hidden bg-gray-900">
      {ids.map((id, idx) => (
        <div
          key={id}
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: idx === current ? 1 : 0 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getImageUrl(id)}
            alt={`NFT #${id + 1}`}
            className="w-full h-full object-cover"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 text-white font-bold text-lg">
            Quantum Rabbit #{id + 1}
          </div>
          <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full font-medium">
            #{id + 1}
          </div>
        </div>
      ))}

      {/* Dots */}
      {count > 1 && (
        <div className="absolute bottom-4 right-4 flex gap-1.5 items-center">
          {ids.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrent(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === current ? "bg-white w-4" : "bg-white/40 w-1.5"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MintCard() {
  const { address, isConnected } = useAccount();
  const [quantity, setQuantity] = useState(1);

  const { data: totalSupply } = useReadContract({ address: CONTRACT, abi: ABI, functionName: "totalSupply", chainId: megaeth.id });
  const { data: maxSupply } = useReadContract({ address: CONTRACT, abi: ABI, functionName: "MAX_SUPPLY", chainId: megaeth.id });
  const { data: mintPrice } = useReadContract({ address: CONTRACT, abi: ABI, functionName: "MINT_PRICE", chainId: megaeth.id });
  const { data: userBalance } = useReadContract({
    address: CONTRACT, abi: ABI, functionName: "balanceOf",
    args: [address!], chainId: megaeth.id, query: { enabled: !!address },
  });

  const { writeContract, data: txHash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  const handleMint = () => {
    if (!mintPrice) return;
    writeContract({
      address: CONTRACT, abi: ABI, functionName: "mint",
      args: [BigInt(quantity)],
      value: (mintPrice as bigint) * BigInt(quantity),
    });
  };

  const minted = totalSupply ? Number(totalSupply) : 0;
  const max = maxSupply ? Number(maxSupply) : 3333;
  const progress = max > 0 ? (minted / max) * 100 : 0;
  const totalCost = mintPrice ? formatEther((mintPrice as bigint) * BigInt(quantity)) : "0";
  const priceEach = mintPrice ? formatEther(mintPrice as bigint) : "0";

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl">

      {/* Animated NFT Slider - 1:1 ratio */}
      <NFTSlider minted={minted} />

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: "Minted", value: minted },
          { label: "Supply", value: max },
          { label: "Price", value: `${priceEach} ETH` },
        ].map((s) => (
          <div key={s.label} className="bg-gray-800 rounded-xl p-3 text-center">
            <p className="text-white font-bold text-sm">{s.value}</p>
            <p className="text-gray-500 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Progress */}
      <div className="mb-5">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>{progress.toFixed(1)}% minted</span>
          <span>{max - minted} remaining</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all"
            style={{ width: `${Math.max(progress, progress > 0 ? 1 : 0)}%` }}
          />
        </div>
      </div>

      {/* Quantity */}
      <div className="flex items-center justify-between bg-gray-800 rounded-xl px-4 py-3 mb-4">
        <span className="text-gray-400 text-sm">Quantity</span>
        <div className="flex items-center gap-4">
          <button onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="w-8 h-8 bg-gray-700 hover:bg-indigo-600 rounded-lg font-bold transition">−</button>
          <span className="w-6 text-center font-semibold">{quantity}</span>
          <button onClick={() => setQuantity((q) => Math.min(20, q + 1))}
            className="w-8 h-8 bg-gray-700 hover:bg-indigo-600 rounded-lg font-bold transition">+</button>
        </div>
      </div>

      {/* Cost */}
      <div className="flex justify-between text-sm text-gray-400 mb-5 px-1">
        <span>Total Cost</span>
        <span className="text-white font-semibold">{totalCost} ETH</span>
      </div>

      {/* Button */}
      {!isConnected ? (
        <div className="flex justify-center">
          <ConnectButton label="Connect Wallet to Mint" />
        </div>
      ) : (
        <button onClick={handleMint} disabled={isPending || isConfirming}
          className="w-full py-3 rounded-xl font-semibold text-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition">
          {isPending ? "Confirm in Wallet..." : isConfirming ? "Minting..." : `Mint ${quantity} NFT${quantity > 1 ? "s" : ""}`}
        </button>
      )}

      {isSuccess && (
        <div className="mt-4 p-3 bg-green-900/40 border border-green-700 rounded-xl text-center text-green-400 text-sm">
          ✅ Minted!{" "}
          <a href={`https://megaeth.blockscout.com/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="underline">
            View transaction
          </a>
        </div>
      )}

      {isConnected && userBalance != null && (
        <p className="text-center text-gray-500 text-xs mt-4">
          You own {userBalance.toString()} NFT{Number(userBalance) !== 1 ? "s" : ""} from this collection
        </p>
      )}
    </div>
  );
}
