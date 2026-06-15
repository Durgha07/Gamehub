/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Star, Gamepad, Heart, Play, Eye } from "lucide-react";
import { Game } from "../types";

interface GameCardProps {
  key?: string;
  game: Game;
  isFavorite: boolean;
  onPlay: () => void;
  onToggleFavorite?: () => void;
  isLoggedIn?: boolean;
}

export default function GameCard({ game, isFavorite, onPlay, onToggleFavorite, isLoggedIn }: GameCardProps) {
  return (
    <div
      id={`game-card-${game.id}`}
      className="group relative bg-[#0A0A0F] border border-white/10 rounded-2xl overflow-hidden hover:border-brand-cyan/40 shadow-lg hover:shadow-[0_0_20px_rgba(0,242,255,0.08)] transition-all duration-300 flex flex-col h-full transform hover:-translate-y-1"
    >
      {/* Thumbnail Aspect Ratio Area */}
      <div className="relative aspect-[16/10] overflow-hidden bg-neutral-950 select-none">
        <img
          src={game.thumbnail}
          alt={game.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            // fallback
            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=400&q=80";
          }}
        />

        {/* Ambient Overlay Layer when hovering */}
        <div className="absolute inset-0 bg-neutral-950/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <button
            onClick={onPlay}
            className="p-3 bg-brand-cyan text-bg-dark rounded-full scale-75 group-hover:scale-100 transition duration-150 shadow-lg shadow-brand-cyan/30 font-bold hover:scale-110 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
          </button>
        </div>

        {/* Floating Category Badge */}
        <span className="absolute left-3 top-3 px-2 py-0.5 rounded-lg bg-[#050508]/90 backdrop-blur-md border border-white/10 text-[9px] font-mono font-bold text-brand-cyan">
          {game.category}
        </span>

        {/* Heart Favorite button on thumb */}
        {onToggleFavorite && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            className={`absolute right-3 top-3 p-1.5 rounded-lg border backdrop-blur-md transition-all duration-150 cursor-pointer ${
              isFavorite
                ? "bg-rose-500/20 border-rose-500/40 text-rose-500"
                : "bg-[#050508]/80 border-white/10 text-white/50 hover:text-white"
            }`}
            title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorite ? "fill-current" : ""}`} />
          </button>
        )}

        {/* Trending or New markers */}
        {game.isNew && (
          <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-brand-cyan text-bg-dark text-[9px] font-mono font-black tracking-wider uppercase">
            NEW
          </span>
        )}
        {!game.isNew && game.isTrending && (
          <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-brand-purple text-white text-[9px] font-mono font-black tracking-wider uppercase">
            TRENDING
          </span>
        )}
      </div>

      {/* Details Box */}
      <div className="p-4 flex flex-col flex-grow justify-between gap-3">
        <div>
          {/* Rating and Plays Row */}
          <div className="flex items-center justify-between text-[10px] font-mono text-white/40 mb-1.5">
            <span className="flex items-center gap-0.5 text-yellow-400">
              <Star className="w-3.5 h-3.5 fill-current" /> {game.rating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1 text-white/55">
              <Eye className="w-3 h-3 text-brand-cyan" />
              {(game.playCount / 1000).toFixed(1)}k plays
            </span>
          </div>

          {/* Title */}
          <h3 className="font-bold text-md text-white tracking-tight line-clamp-1 group-hover:text-brand-cyan transition">
            {game.title}
          </h3>

          {/* Short description */}
          <p className="text-xs text-white/60 line-clamp-2 mt-1 leading-relaxed">
            {game.description}
          </p>
        </div>

        {/* Play Now Button triggers */}
        <button
          onClick={onPlay}
          className="w-full py-2 bg-white/5 hover:bg-brand-cyan hover:text-bg-dark font-mono text-xs font-bold text-white/80 hover:text-bg-dark rounded-xl border border-white/10 hover:border-brand-cyan transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm group-hover:shadow-brand-cyan/5 select-none"
        >
          <Gamepad className="w-3.5 h-3.5" /> PLAY GAME
        </button>
      </div>
    </div>
  );
}
