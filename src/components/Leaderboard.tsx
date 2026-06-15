/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Trophy, Medal, Search, Flame, Gamepad, Calendar, Star, Users } from "lucide-react";
import { Game, LeaderboardEntry } from "../types";

interface LeaderboardProps {
  games: Game[];
  currentUserId?: string;
  onSelectGame: (gameId: string) => void;
}

export default function Leaderboard({ games, currentUserId, onSelectGame }: LeaderboardProps) {
  const [selectedGameId, setSelectedGameId] = useState<string>("all");
  const [boardEntries, setBoardEntries] = useState<LeaderboardEntry[]>([]);

  // Seed or fetch leaderboard scores from localStorage
  useEffect(() => {
    const rawScores = localStorage.getItem("gamehub_leaderboard_db");
    
    if (rawScores) {
      setBoardEntries(JSON.parse(rawScores));
    } else {
      // Seed rich dummy competitive records
      const seedScores: LeaderboardEntry[] = [];
      const competitorNames = [
        "SpeedyGamer", "ShadowRacer", "GlitchKilla", "PixelLord", 
        "NeoMatrix", "ApexHunter", "ZeroGravity", "VoltSkater",
        "BananaKing", "AngrySlinger", "SlicerBlade", "DashNinja"
      ];

      games.forEach((game) => {
        // Create 3-5 competitor scores per game
        const count = 3 + Math.floor(Math.random() * 3);
        const baseScore = game.id.includes("runner") || game.id.includes("surf") ? 15000 : game.id.includes("dash") ? 8000 : 2500;
        
        for (let idx = 0; idx < count; idx++) {
          const randIdx = Math.floor(Math.random() * competitorNames.length);
          seedScores.push({
            id: `entry_${game.id}_${idx}`,
            gameId: game.id,
            gameTitle: game.title,
            username: competitorNames[randIdx],
            score: Math.floor(baseScore * (1 + Math.random() * 2)),
            date: new Date(Date.now() - idx * 24 * 3600 * 1000).toISOString().split("T")[0],
          });
        }
      });

      // Sort globally by score descending
      seedScores.sort((a, b) => b.score - a.score);
      localStorage.setItem("gamehub_leaderboard_db", JSON.stringify(seedScores));
      setBoardEntries(seedScores);
    }
  }, [games]);

  // Handle manual score updates if user played recently
  useEffect(() => {
    const handleScoreSync = () => {
      const rawScores = localStorage.getItem("gamehub_leaderboard_db");
      if (rawScores) setBoardEntries(JSON.parse(rawScores));
    };
    window.addEventListener("storage", handleScoreSync);
    return () => window.removeEventListener("storage", handleScoreSync);
  }, []);

  // Filter entries
  const filteredEntries = selectedGameId === "all"
    ? [...boardEntries].sort((a, b) => b.score - a.score)
    : boardEntries.filter((entry) => entry.gameId === selectedGameId).sort((a, b) => b.score - a.score);

  return (
    <div className="bg-[#0A0A0F] border border-white/10 rounded-3xl p-6 lg:p-8 shadow-xl max-w-5xl mx-auto animate-fade-in">
      {/* Header bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-brand-cyan/10 border border-brand-cyan/30 text-brand-cyan rounded-2xl shadow-[0_0_15px_rgba(0,242,255,0.15)]">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Competitors Ladder</h2>
            <p className="text-xs text-white/55">Play GameHub Native Arcade games to beat the records and climb high scores</p>
          </div>
        </div>

        {/* Global vs Specific Game Selectors */}
        <div className="flex items-center gap-2 font-mono text-xs w-full md:w-auto">
          <span className="text-white/40 hidden lg:inline uppercase font-bold tracking-wider text-[10px]">Filter Stage:</span>
          <select
            value={selectedGameId}
            onChange={(e) => setSelectedGameId(e.target.value)}
            className="bg-[#050508] border border-white/10 rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50 w-full md:w-56 cursor-pointer font-sans"
          >
            <option value="all">🏆 All-Games Hall of Fame</option>
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                🎮 {g.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid: Hall of Fame podium (Top 3 competitors) in general views */}
      {filteredEntries.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* Rank 2 (Silver) */}
          {filteredEntries[1] && (
            <div className="bg-white/5 border border-white/10 p-5 rounded-3xl flex flex-col items-center text-center order-2 md:order-1 relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-1 bg-slate-400"></div>
              <div className="w-10 h-10 rounded-full bg-slate-400/10 flex items-center justify-center text-slate-300 font-bold border border-slate-400/30 mb-3 font-mono">
                2nd
              </div>
              <span className="font-bold text-white text-sm tracking-tight">{filteredEntries[1].username}</span>
              <span className="text-[10px] font-mono text-brand-cyan mt-1 uppercase tracking-wider">{filteredEntries[1].gameTitle}</span>
              <span className="text-xl font-black text-slate-300 font-mono mt-3">{filteredEntries[1].score.toLocaleString()}</span>
              <span className="text-[9px] font-mono text-white/30 mt-1">Recorded: {filteredEntries[1].date}</span>
            </div>
          )}

          {/* Rank 1 (Gold) */}
          {filteredEntries[0] && (
            <div className="bg-white/[0.07] border border-brand-cyan/40 p-6 rounded-3xl flex flex-col items-center text-center order-1 md:order-2 relative overflow-hidden ring-1 ring-brand-cyan/20 shadow-xl shadow-brand-cyan/5">
              <div className="absolute top-0 inset-x-0 h-1 bg-brand-cyan"></div>
              <div className="w-12 h-12 rounded-full bg-brand-cyan/20 flex items-center justify-center text-brand-cyan font-bold border border-brand-cyan/35 mb-3 font-mono text-lg animate-pulse">
                🏅 1st
              </div>
              <span className="font-extrabold text-white text-md tracking-tight flex items-center gap-1">
                {filteredEntries[0].username} <Flame className="w-3.5 h-3.5 text-brand-cyan fill-current" />
              </span>
              <span className="text-[10px] font-mono text-brand-cyan mt-1 uppercase tracking-wider font-bold">{filteredEntries[0].gameTitle}</span>
              <span className="text-2xl font-black text-brand-cyan font-mono mt-3">{filteredEntries[0].score.toLocaleString()}</span>
              <span className="text-[9px] font-mono text-white/50 mt-1 font-bold">Recorded: {filteredEntries[0].date}</span>
            </div>
          )}

          {/* Rank 3 (Bronze) */}
          {filteredEntries[2] && (
            <div className="bg-white/5 border border-white/10 p-5 rounded-3xl flex flex-col items-center text-center order-3 relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-1 bg-brand-purple"></div>
              <div className="w-10 h-10 rounded-full bg-brand-purple/10 flex items-center justify-center text-brand-purple font-bold border border-brand-purple/30 mb-3 font-mono">
                3rd
              </div>
              <span className="font-bold text-white text-sm tracking-tight">{filteredEntries[2].username}</span>
              <span className="text-[10px] font-mono text-brand-purple mt-1 uppercase tracking-wider">{filteredEntries[2].gameTitle}</span>
              <span className="text-xl font-black text-brand-purple font-mono mt-3">{filteredEntries[2].score.toLocaleString()}</span>
              <span className="text-[9px] font-mono text-white/30 mt-1">Recorded: {filteredEntries[2].date}</span>
            </div>
          )}
        </div>
      )}

      {/* Main Competitor ladder table list */}
      <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#050508]">
        <table className="w-full font-mono text-xs text-left border-collapse">
          <thead>
            <tr className="bg-white/[0.04] border-b border-white/10 text-white/40 uppercase text-[10px] tracking-wider font-bold">
              <th className="py-4 px-5 font-bold">LADDER RANK</th>
              <th className="py-4 px-5">GAMER TAG</th>
              <th className="py-4 px-5">GAME STAGE</th>
              <th className="py-4 px-5 text-right">HIGH SCORE</th>
              <th className="py-4 px-5 text-right">DATE LOG</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredEntries.slice(3).map((entry, index) => {
              const actualRank = index + 4;
              return (
                <tr
                  key={entry.id}
                  className="hover:bg-white/[0.03] transition group font-sans text-white/85"
                >
                  <td className="py-3 px-5 font-mono text-xs font-bold text-white/40 flex items-center gap-2">
                    <span className="w-5 inline-block text-white/50 font-bold">{actualRank}</span>
                    <Medal className="w-3.5 h-3.5 text-white/30 group-hover:text-white/60 transition" />
                  </td>
                  <td className="py-3 px-5 font-bold text-white group-hover:text-brand-cyan transition truncate max-w-[150px]">
                    {entry.username}
                  </td>
                  <td className="py-3 px-5">
                    <button
                      onClick={() => onSelectGame(entry.gameId)}
                      className="px-2.5 py-0.5 rounded-lg bg-white/5 hover:bg-brand-cyan hover:text-bg-dark border border-white/10 text-[10px] text-brand-cyan font-mono uppercase transition cursor-pointer font-bold"
                    >
                      {entry.gameTitle}
                    </button>
                  </td>
                  <td className="py-3 px-5 text-right font-mono text-brand-cyan font-bold text-xs">
                    {entry.score.toLocaleString()}
                  </td>
                  <td className="py-3 px-5 text-right text-xs font-mono text-white/30">
                    {entry.date}
                  </td>
                </tr>
              );
            })}

            {filteredEntries.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-white/30 font-mono">
                  <Gamepad className="w-8 h-8 text-white/20 mx-auto mb-2 animate-pulse" />
                  No records stored for this stage yet.
                  <br />
                  <span className="text-xs text-white/40 mt-1 block">Be the first to perform!</span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
