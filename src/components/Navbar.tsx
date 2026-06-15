/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Search, Trophy, Heart, LogIn, LogOut, Shield, Gamepad2, Compass, Cpu } from "lucide-react";
import { User } from "../types";

interface NavbarProps {
  currentUser: User | null;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export default function Navbar({
  currentUser,
  searchQuery,
  onSearchChange,
  onOpenAuth,
  onLogout,
  currentTab,
  onTabChange,
}: NavbarProps) {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 bg-[#0A0A0F] border-b border-white/10 shadow-lg px-4 lg:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left: Brand Logo & Navigation Links */}
        <div className="flex flex-col sm:flex-row items-center gap-8 w-full md:w-auto">
          {/* Brand Logo */}
          <div
            onClick={() => onTabChange("home")}
            className="flex items-center gap-2 cursor-pointer group select-none"
          >
            <div className="p-2 rounded-lg bg-gradient-to-tr from-[#00F2FF] to-[#7000FF] text-white shadow-lg shadow-brand-cyan/15 group-hover:scale-105 transition duration-150 font-black italic">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tighter text-white flex items-center gap-1 uppercase italic">
                GAME<span className="text-brand-cyan">HUB</span>
              </span>
              <span className="text-[9px] text-white/40 font-mono tracking-widest -mt-1 flex items-center gap-0.5 uppercase font-bold">
                <Cpu className="w-2 h-2 text-brand-cyan animate-pulse" /> CLOUD ENVIRONMENT
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none font-mono text-xs font-semibold">
            <button
              onClick={() => onTabChange("home")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all duration-150 cursor-pointer border ${
                currentTab === "home"
                  ? "bg-white/5 border-white/10 text-brand-cyan font-bold"
                  : "text-white/60 hover:text-white hover:bg-white/5 border-transparent"
              }`}
            >
              <Compass className="w-3.5 h-3.5" /> EXPLORE
            </button>

            <button
              onClick={() => onTabChange("leaderboard")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all duration-150 cursor-pointer border ${
                currentTab === "leaderboard"
                  ? "bg-white/5 border-white/10 text-brand-cyan font-bold"
                  : "text-white/60 hover:text-white hover:bg-white/5 border-transparent"
              }`}
            >
              <Trophy className="w-3.5 h-3.5" /> LADDERS
            </button>

            {currentUser && (
              <button
                onClick={() => onTabChange("favorites")}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all duration-150 cursor-pointer border ${
                  currentTab === "favorites"
                    ? "bg-white/5 border-white/10 text-brand-cyan font-bold"
                    : "text-white/60 hover:text-white hover:bg-white/5 border-transparent"
                }`}
              >
                <Heart className="w-3.5 h-3.5" /> FAVORITES
              </button>
            )}

            {currentUser?.isAdmin && (
              <button
                id="admin-nav-btn"
                onClick={() => onTabChange("admin")}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border transition-all duration-150 cursor-pointer ${
                  currentTab === "admin"
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-bold"
                    : "text-white/60 hover:text-white hover:bg-white/5 border-transparent"
                }`}
              >
                <Shield className="w-3.5 h-3.5" /> ADMIN HUB
              </button>
            )}
          </div>
        </div>

        {/* Right: Search bar & User Session profile */}
        <div className="flex items-center gap-4 w-full md:w-auto justify-end">
          {/* Live Search Input */}
          <div className="relative w-full md:w-64 max-w-sm">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search 15+ browser games..."
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (currentTab !== "home" && currentTab !== "favorites") {
                  onTabChange("home");
                }
              }}
              className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-xs text-white placeholder-white/40 focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50 transition duration-150"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white text-[10px] font-mono bg-white/10 px-1.5 py-0.5 rounded-full"
              >
                CLEAR
              </button>
            )}
          </div>

          {/* User Sign In and Profile actions */}
          <div>
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2.5 bg-white/5 hover:bg-white/10 border border-white/10 px-3.5 py-1.5 rounded-full text-xs font-semibold text-white transition cursor-pointer select-none"
                >
                  <div className="w-5.5 h-5.5 rounded-full bg-brand-purple/30 border border-brand-cyan/40 flex items-center justify-center text-[10px] text-brand-cyan font-mono uppercase font-bold">
                    {currentUser.username.substring(0, 2)}
                  </div>
                  <span className="max-w-[80px] truncate">{currentUser.username}</span>
                  {currentUser.isAdmin && (
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 text-[8px] font-mono border border-emerald-500/20">
                      ADMIN
                    </span>
                  )}
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-[#07070B] border border-white/10 rounded-2xl shadow-2xl p-2 z-50 animate-fade-in font-mono text-xs">
                    <div className="px-3 py-2 border-b border-white/5 text-white/40 text-[10px] truncate">
                      PID: {currentUser.id}
                      <br />
                      {currentUser.email}
                    </div>

                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        onTabChange("favorites");
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5 text-rose-500" /> My Saved
                    </button>

                    {currentUser.isAdmin && (
                      <button
                        onClick={() => {
                          setProfileOpen(false);
                          onTabChange("admin");
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-emerald-400 hover:bg-emerald-500/10 transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <Shield className="w-3.5 h-3.5" /> Admin Panel
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        onLogout();
                      }}
                      className="w-full text-left px-3 py-2 text-rose-400 hover:bg-rose-500/10 rounded-xl transition flex items-center gap-1.5 mt-1 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                id="sign-in-nav-btn"
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-5 py-2 bg-brand-cyan hover:bg-brand-cyan/85 text-neutral-950 text-xs font-black rounded-full uppercase tracking-wider transition cursor-pointer shadow-[0_0_15px_rgba(0,242,255,0.3)] hover:shadow-[0_0_20px_rgba(0,242,255,0.55)] transform active:scale-95"
              >
                <LogIn className="w-3.5 h-3.5 stroke-[2.5]" /> SIGN IN
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
