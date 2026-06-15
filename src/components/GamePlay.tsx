/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ArrowLeft, Star, Heart, Share2, CornerDownRight, Gamepad, Info, Laptop, Sparkles, MessageSquare, Plus, Check } from "lucide-react";
import { Game, Review, User } from "../types";
import NativeArcade from "./NativeArcade";

interface GamePlayProps {
  game: Game;
  allGames: Game[];
  currentUser: User | null;
  onBack: () => void;
  onPlayGame: (game: Game) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export default function GamePlay({
  game,
  allGames,
  currentUser,
  onBack,
  onPlayGame,
  isFavorite,
  onToggleFavorite,
}: GamePlayProps) {
  // Toggle between iframe original or canvas native version
  const [playMode, setPlayMode] = useState<"original" | "native">("original");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [userRating, setUserRating] = useState(5);
  const [userComment, setUserComment] = useState("");
  const [showShareMsg, setShowShareMsg] = useState(false);
  const [ratingsAverage, setRatingsAverage] = useState(game.rating);

  // Load reviews from localStorage
  useEffect(() => {
    const raw = localStorage.getItem("gamehub_reviews_db");
    if (raw) {
      const records = JSON.parse(raw) as Review[];
      setReviews(records.filter((r) => r.gameId === game.id));
    } else {
      setReviews([]);
    }
  }, [game.id]);

  const handleSaveScore = (score: number) => {
    // Record played high-score into global leaderboard
    const leaderDB = JSON.parse(localStorage.getItem("gamehub_leaderboard_db") || "[]");
    const name = currentUser ? currentUser.username : "AnonymousHacker";
    
    leaderDB.push({
      id: `entry_${game.id}_usr_${Date.now()}`,
      gameId: game.id,
      gameTitle: game.title,
      username: name,
      score: score,
      date: new Date().toISOString().split("T")[0],
    });

    localStorage.setItem("gamehub_leaderboard_db", JSON.stringify(leaderDB));
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userComment) return;

    const newReview: Review = {
      id: `rev_${Date.now()}`,
      gameId: game.id,
      username: currentUser ? currentUser.username : "GuestPlayer",
      rating: userRating,
      comment: userComment,
      createdAt: new Date().toISOString().split("T")[0],
    };

    // Save global
    const gRaw = localStorage.getItem("gamehub_reviews_db");
    const globalReviews = gRaw ? (JSON.parse(gRaw) as Review[]) : [];
    globalReviews.unshift(newReview);
    localStorage.setItem("gamehub_reviews_db", JSON.stringify(globalReviews));

    // Update local state
    setReviews((prev) => [newReview, ...prev]);
    setUserComment("");

    // Recalculate rating dynamically for session
    const currentList = [newReview, ...reviews];
    const total = currentList.reduce((acc, r) => acc + r.rating, 0);
    setRatingsAverage(parseFloat((total / currentList.length).toFixed(1)));
  };

  const triggerShareLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setShowShareMsg(true);
    setTimeout(() => setShowShareMsg(false), 3000);
  };

  // Filter sibling recommendations
  const relatedGames = allGames
    .filter((g) => g.category === game.category && g.id !== game.id)
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-8 animate-fade-in">
      {/* Return header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4.5 py-2.5 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white rounded-full border border-white/10 transition text-xs font-mono select-none cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> RETURN TO INDEX
        </button>

        {/* Play mode picker tabs */}
        <div className="flex items-center bg-[#07070B] p-1 rounded-full border border-white/10 font-mono text-[10px] sm:text-xs">
          <button
            onClick={() => setPlayMode("original")}
            className={`px-4.5 py-2.5 rounded-full font-black transition flex items-center gap-1.5 cursor-pointer uppercase ${
              playMode === "original"
                ? "bg-brand-cyan text-[#050508] shadow-[0_0_15px_rgba(0,242,255,0.3)]"
                : "text-white/60 hover:text-white"
            }`}
          >
            <Laptop className="w-3.5 h-3.5" /> ORIGINAL (IFRAME)
          </button>
          <button
            onClick={() => setPlayMode("native")}
            className={`px-4.5 py-2.5 rounded-full font-black transition flex items-center gap-1.5 cursor-pointer uppercase ${
              playMode === "native"
                ? "bg-brand-purple text-white shadow-[0_0_15px_rgba(112,0,255,0.3)]"
                : "text-white/60 hover:text-white"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> GAMEHUB ARCADE CANVAS
          </button>
        </div>
      </div>

      {/* Main layout split: Game viewport on left, info deck on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Interactive Game Area */}
        <div className="lg:col-span-2 space-y-6">
          {playMode === "original" ? (
            <div className="relative w-full aspect-[16/9] bg-[#0c0d1c] border border-white/10 rounded-3xl overflow-hidden shadow-2xl group">
              {/* Outer top bar */}
              <div className="absolute top-0 inset-x-0 bg-[#07070B]/90 backdrop-blur-sm border-b border-white/10 px-4 py-2.5 z-10 flex items-center justify-between text-[10px] font-mono select-none">
                <span className="text-white/40 flex items-center gap-1 font-mono">
                  🎮 EMBEDDED ENGINE: <strong className="text-brand-cyan uppercase font-extrabold">{game.title}</strong>
                </span>
                <span className="text-brand-cyan font-bold flex items-center gap-1 font-mono">
                  ● SYSTEM NOMINAL
                </span>
              </div>

              {/* Iframe element */}
              <iframe
                id="playable-game-iframe"
                src={game.embedUrl}
                title={game.title}
                referrerPolicy="no-referrer"
                allow="autoplay; fullscreen; keyboard"
                sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                className="w-full h-full border-none pt-9 block"
              />
            </div>
          ) : (
            <NativeArcade
              gameId={game.id}
              gameTitle={game.title}
              nativeGameId={game.nativeGameId}
              onSaveScore={handleSaveScore}
            />
          )}

          {/* Social actions strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0A0A0F] border border-white/10 p-5 rounded-3xl shadow-lg">
            <div>
              <h2 className="text-xl font-extrabold text-white leading-none tracking-tight">
                {game.title}
              </h2>
              <p className="text-xs text-white/55 mt-2 flex items-center gap-1 font-mono">
                ⭐ Rated: <span className="text-brand-cyan font-bold">{ratingsAverage}</span> on GameHub
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Save favorite */}
              <button
                onClick={onToggleFavorite}
                className={`flex items-center gap-1.5 px-4.5 py-2 rounded-full border text-xs font-mono transition-all duration-150 cursor-pointer ${
                  isFavorite
                    ? "bg-rose-500/15 border-rose-500/30 text-rose-500 font-black uppercase"
                    : "bg-white/5 border-white/10 text-white/60 hover:text-white"
                }`}
                title={isFavorite ? "Saved" : "Save Favorite"}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`} />
                {isFavorite ? "SAVED" : "SAVE FAVORITE"}
              </button>

              {/* Share links */}
              <div className="relative">
                <button
                  onClick={triggerShareLink}
                  className="flex items-center gap-1.5 px-4.5 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white/80 hover:text-white text-xs font-mono transition cursor-pointer"
                >
                  <Share2 className="w-4 h-4" /> SHARE
                </button>
                {showShareMsg && (
                  <span className="absolute right-0 top-11 px-3 py-1 bg-brand-cyan text-bg-dark font-mono text-[9px] font-bold rounded-lg shadow-lg animate-fade-in z-20 flex items-center gap-1">
                    <Check className="w-3 h-3 stroke-[2.5]" /> LINK COPIED!
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Comprehensive reviews and rating submissions column */}
          <div className="bg-[#0A0A0F] border border-white/10 rounded-3xl p-6 shadow-md space-y-6">
            <h3 className="text-xs font-bold font-mono tracking-widest text-white/60 uppercase flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-brand-cyan" /> Gamer Reviews & Logs
            </h3>

            {/* Custom Review Submission form */}
            <form onSubmit={handleReviewSubmit} className="space-y-4 bg-white/5 p-4 rounded-2xl border border-white/10">
              <span className="block text-[10px] font-mono text-white/40 uppercase font-black tracking-wider">Leave your rating</span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setUserRating(star)}
                    className="p-1 hover:scale-110 transition cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        userRating >= star ? "fill-current text-yellow-400" : "text-white/10"
                      }`}
                    />
                  </button>
                ))}
              </div>

              <div>
                <textarea
                  placeholder="Share your thoughts about this game's controls or design..."
                  value={userComment}
                  onChange={(e) => setUserComment(e.target.value)}
                  className="w-full bg-[#050508]/60 border border-white/10 rounded-xl px-4 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50 h-20 resize-none"
                  required
                />
              </div>

              <button
                type="submit"
                id="review-submit-btn"
                className="px-5 py-2.5 bg-brand-cyan hover:bg-brand-cyan/85 text-bg-dark font-mono text-xs font-black uppercase rounded-full transition duration-150 cursor-pointer flex items-center gap-1 shadow-[0_0_15px_rgba(0,242,255,0.25)]"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" /> SUBMIT LOG ENTRY
              </button>
            </form>

            {/* Reviews display list */}
            <div className="divide-y divide-white/5">
              {reviews.map((r) => (
                <div key={r.id} className="py-4 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono text-white/40">
                    <span className="font-bold text-white font-sans">{r.username}</span>
                    <span className="flex items-center gap-0.5 text-yellow-400 text-[10px]">
                      <Star className="w-3.5 h-3.5 fill-current" /> {r.rating}
                    </span>
                  </div>
                  <p className="text-xs text-white/80 leading-relaxed">{r.comment}</p>
                  <span className="block text-[9px] font-mono text-white/30">Date logged: {r.createdAt}</span>
                </div>
              ))}

              {reviews.length === 0 && (
                <div className="py-6 text-center text-white/40 font-mono text-xs">
                  No review logs registered for this game. Write one above!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Gameplay Information & Controls Panel */}
        <div className="space-y-6">
          {/* Controls instructions Box */}
          <div className="bg-[#0A0A0F] border border-white/10 p-5 rounded-3xl shadow-md space-y-4">
            <h3 className="text-xs font-bold font-mono tracking-widest text-brand-cyan uppercase flex items-center gap-1.5">
              <Gamepad className="w-4 h-4" /> Keyboard Controllers
            </h3>
            <div className="space-y-2.5 font-mono text-xs">
              {game.controls.map((ctrl, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between border-b border-white/5 pb-2 last:border-none last:pb-0 text-white/80"
                >
                  <span className="text-[10px] text-white/45 truncate max-w-[130px]" title={ctrl.action}>{ctrl.action}</span>
                  <span className="px-2 py-1 rounded bg-[#050508]/80 border border-white/10 text-white font-mono text-[9px] font-bold max-w-[140px] truncate">
                    {ctrl.key}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* About metadata instructions */}
          <div className="bg-[#0A0A0F] border border-white/10 p-5 rounded-3xl shadow-md space-y-4">
            <h3 className="text-xs font-bold font-mono tracking-widest text-[#7000FF] uppercase flex items-center gap-1.5">
              <Info className="w-4 h-4 text-brand-purple" /> Action Objective
            </h3>
            <ul className="space-y-2 text-xs text-white/80 leading-relaxed">
              {game.instructions.map((inst, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CornerDownRight className="w-3.5 h-3.5 text-brand-cyan flex-shrink-0 mt-0.5" />
                  <span>{inst}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Authentic Info Specifications */}
          <div className="bg-[#0A0A0F] border border-white/10 p-5 rounded-3xl space-y-3 font-mono text-[10px] text-white/55">
            <div className="flex justify-between">
              <span>CATEGORY:</span>
              <span className="text-white font-bold tracking-tight uppercase">{game.category}</span>
            </div>
            <div className="flex justify-between">
              <span>SYSTEM COMPILE:</span>
              <span className="text-brand-cyan font-bold tracking-tight uppercase">HTML5 Web Build</span>
            </div>
            <div className="flex justify-between">
              <span>SCREEN CONTROLS:</span>
              <span className="text-white font-bold tracking-tight uppercase">Keyboard / Mobile Touch</span>
            </div>
            <div className="flex justify-between">
              <span>COMPATIBILITY:</span>
              <span className="text-emerald-400 font-bold tracking-widest uppercase">Responsive Web</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sibling Category Recommended games listing */}
      {relatedGames.length > 0 && (
        <div className="space-y-4 pt-6 border-t border-white/10">
          <h3 className="text-lg font-black text-white italic uppercase tracking-tighter flex items-center gap-1">
            ⚡ MORE RELATED <strong className="text-brand-cyan font-bold not-italic">{game.category}</strong> GAMES
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {relatedGames.map((rg) => (
              <div
                key={rg.id}
                onClick={() => onPlayGame(rg)}
                className="bg-[#0A0A0F] hover:bg-[#07070B] border border-white/10 hover:border-brand-cyan/25 rounded-2xl p-3 flex items-center gap-3 transition cursor-pointer select-none"
              >
                <img
                  src={rg.thumbnail}
                  alt={rg.title}
                  className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-white/10"
                />
                <div className="truncate min-w-0">
                  <h4 className="text-xs font-bold text-white truncate group-hover:text-brand-cyan">
                    {rg.title}
                  </h4>
                  <span className="text-[10px] text-white/40 block mt-0.5">⭐ {rg.rating.toFixed(1)} rating</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
