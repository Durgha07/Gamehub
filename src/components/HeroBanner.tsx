/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Play, Star, Flame, Calendar, Award } from "lucide-react";
import { Game } from "../types";

interface HeroBannerProps {
  featuredGames: Game[];
  onPlayGame: (game: Game) => void;
}

export default function HeroBanner({ featuredGames, onPlayGame }: HeroBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto scroll featured banner every 8 seconds
  useEffect(() => {
    if (featuredGames.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredGames.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [featuredGames]);

  if (featuredGames.length === 0) return null;
  const activeGame = featuredGames[currentIndex];

  return (
    <div className="relative w-full overflow-hidden rounded-3xl bg-[#0A0A0F] border border-white/10 shadow-2xl aspect-[21/9] min-h-[340px] flex items-center p-6 sm:p-10 lg:p-12">
      {/* Background Cover Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-700 ease-in-out select-none scale-102"
        style={{ backgroundImage: `url(${activeGame.thumbnail})` }}
      />
      
      {/* Ambient Dark Neon Overlap Mask */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#050508] via-[#050508]/60 to-transparent"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#050508] to-transparent"></div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-xl flex flex-col items-start gap-4 h-full justify-center">
        {/* Dynamic Badge */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-brand-cyan text-bg-dark font-mono text-[10px] font-bold rounded uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 fill-current" /> FEATURED
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-white/5 text-white/60 border border-white/10 font-mono text-[10px] font-bold rounded uppercase tracking-wider">
            <Award className="w-3.5 h-3.5 text-brand-cyan" /> +5k players online
          </span>
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl lg:text-5.5xl font-black text-white italic tracking-tighter uppercase leading-none">
          {activeGame.title.split(" ").slice(0, -1).join(" ")} <span className="text-brand-cyan">{activeGame.title.split(" ").pop()}</span>
        </h1>

        {/* Rating and Info */}
        <div className="flex items-center gap-4 text-xs font-mono text-white/60">
          <span className="inline-flex items-center gap-1 text-yellow-400 font-bold">
            <Star className="w-4 h-4 fill-current" />
            {activeGame.rating} Rating
          </span>
          <span className="text-white/20">•</span>
          <span className="text-brand-cyan font-bold uppercase tracking-widest text-[10px]">{activeGame.category}</span>
          <span className="text-white/20">•</span>
          <span className="text-white/60">{(activeGame.playCount / 1000).toFixed(1)}k Plays</span>
        </div>

        {/* Description */}
        <p className="text-white/70 text-sm leading-relaxed line-clamp-3">
          {activeGame.longDescription}
        </p>

        {/* Action Button */}
        <button
          onClick={() => onPlayGame(activeGame)}
          className="flex items-center gap-2 px-8 py-3.5 bg-brand-cyan text-bg-dark font-black rounded-full uppercase tracking-wider text-xs shadow-[0_0_20px_rgba(0,242,255,0.4)] hover:shadow-[0_0_25px_rgba(0,242,255,0.6)] transition-all duration-150 transform hover:-translate-y-0.5 cursor-pointer active:scale-[0.98] mt-2 group"
        >
          <span>PLAY NOW</span>
          <Play className="w-4 h-4 fill-current group-hover:scale-110 transition duration-150" />
        </button>
      </div>

      {/* Tab Selectors dots */}
      <div className="absolute right-6 sm:right-10 bottom-6 flex items-center gap-2 z-10">
        {featuredGames.map((game, idx) => (
          <button
            key={game.id}
            onClick={() => setCurrentIndex(idx)}
            className={`h-2.5 rounded-full transition-all duration-300 border ${
              currentIndex === idx
                ? "w-8 bg-brand-cyan border-brand-cyan/50"
                : "w-2.5 bg-white/10 border-white/15 hover:bg-white/25"
            }`}
            title={`Showcase ${game.title}`}
          />
        ))}
      </div>
    </div>
  );
}
