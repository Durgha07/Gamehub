/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { X, Lock, Mail, User as UserIcon, ShieldAlert } from "lucide-react";
import { User } from "../types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email || !password || (!isLogin && !username)) {
      setErrorMsg("Please fill out all required fields.");
      return;
    }

    // Capture or simulate credentials save in client local storage
    const usersData = JSON.parse(localStorage.getItem("gamehub_users_db") || "[]") as User[];
    
    if (isLogin) {
      // Find matching user
      const existingUser = usersData.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        onAuthSuccess(existingUser);
        onClose();
      } else {
        // Create auto-generated user for convenience since this is demo app in sandbox
        const newUser: User = {
          id: `usr_${Date.now()}`,
          username: email.split("@")[0],
          email: email.toLowerCase(),
          isAdmin: email.toLowerCase() === "senthilcts671@gmail.com" || email.toLowerCase().includes("admin"),
          favorites: [],
          recentlyPlayed: [],
          createdAt: new Date().toISOString(),
        };
        usersData.push(newUser);
        localStorage.setItem("gamehub_users_db", JSON.stringify(usersData));
        onAuthSuccess(newUser);
        onClose();
      }
    } else {
      // Register
      const searchEmail = usersData.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (searchEmail) {
        setErrorMsg("Email address already registered.");
        return;
      }
      const newUser: User = {
        id: `usr_${Date.now()}`,
        username: username,
        email: email.toLowerCase(),
        isAdmin: isAdmin || email.toLowerCase() === "senthilcts671@gmail.com" || username.toLowerCase().includes("admin"),
        favorites: [],
        recentlyPlayed: [],
        createdAt: new Date().toISOString(),
      };
      usersData.push(newUser);
      localStorage.setItem("gamehub_users_db", JSON.stringify(usersData));
      onAuthSuccess(newUser);
      onClose();
    }
  };

  const handleGuestLogin = () => {
    const guestUser: User = {
      id: "usr_guest",
      username: "GuestGamer_" + Math.floor(Math.random() * 900 + 100),
      email: "guest@gamehub.io",
      isAdmin: false,
      favorites: ["subway-surfers", "moto-x3m"],
      recentlyPlayed: ["geometry-dash"],
      createdAt: new Date().toISOString(),
    };
    onAuthSuccess(guestUser);
    onClose();
  };

  const handleAdminLauncher = () => {
    const adminUser: User = {
      id: "usr_admin",
      username: "Senthil_Admin",
      email: "senthilcts671@gmail.com",
      isAdmin: true,
      favorites: ["subway-surfers", "moto-x3m", "angry-birds"],
      recentlyPlayed: ["geometry-dash", "stickman-hook"],
      createdAt: new Date().toISOString(),
    };
    onAuthSuccess(adminUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#050508]/85 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in animate-duration-200">
      <div
        id="auth-modal-card"
        className="relative bg-[#0A0A0F] border border-white/10 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-8"
      >
        {/* Glow Header Accent */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-brand-cyan to-brand-purple"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/40 hover:text-white bg-white/5 hover:bg-white/10 p-1.5 rounded-full border border-white/10 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Title */}
        <div className="text-center mb-6 mt-2">
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">
            {isLogin ? "Welcome Back" : "Register Profile"}
          </h2>
          <p className="text-xs text-white/55 mt-1 font-sans">
            {isLogin ? "Sign in to track scores, rate games and sync favorites" : "Create an account to join the competitive leaderboard"}
          </p>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl mb-4">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Auth form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-[10px] font-mono font-bold tracking-wider text-white/40 mb-1.5">
                GAMER HANDLE (USERNAME)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40">
                  <UserIcon className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="e.g. MasterGamer_99"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#050508] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-mono font-bold tracking-wider text-white/40 mb-1.5">
              EMAIL ADDRESS
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#050508] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold tracking-wider text-white/40 mb-1.5">
              SECURITY KEY (PASSWORD)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#050508] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50"
              />
            </div>
          </div>

          {!isLogin && (
            <div className="flex items-center gap-2 pt-1.5">
              <input
                type="checkbox"
                id="is-admin-checkbox"
                checked={isAdmin}
                onChange={(e) => setIsAdmin(e.target.checked)}
                className="rounded border-white/10 bg-[#050508] text-brand-cyan focus:ring-brand-cyan w-4 h-4"
              />
              <label htmlFor="is-admin-checkbox" className="text-xs text-white/55">
                Request Administrator Dashboard access (Admin permissions)
              </label>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 bg-brand-cyan text-bg-dark text-xs font-black uppercase tracking-wider rounded-full transition duration-150 shadow-[0_0_15px_rgba(0,242,255,0.25)] active:scale-[0.98] mt-2 cursor-pointer"
          >
            {isLogin ? "SIGN IN TO PORTAL" : "ESTABLISH PROFILE REGISTRY"}
          </button>
        </form>

        {/* Toggle view */}
        <div className="text-center mt-4">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-xs text-brand-cyan hover:text-brand-cyan/85 transition underline decoration-dotted font-bold cursor-pointer"
          >
            {isLogin ? "Need a platform account? Register here" : "Already have a console key? Sign in"}
          </button>
        </div>

        {/* Divider */}
        <div className="relative flex py-4 items-center">
          <div className="flex-grow border-t border-white/10"></div>
          <span className="flex-shrink mx-4 text-[9px] font-mono text-white/40 tracking-widest font-black uppercase">
            OR SELECT DEMO ACCOUNTS
          </span>
          <div className="flex-grow border-t border-white/10"></div>
        </div>

        {/* Guest and Demo Launcher buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleGuestLogin}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-xs text-white font-mono rounded-full transition cursor-pointer uppercase font-bold"
          >
            🕹️ Guest
          </button>
          <button
            onClick={handleAdminLauncher}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-brand-purple/20 border border-brand-purple/30 hover:bg-brand-purple/35 text-xs text-white font-mono rounded-full transition cursor-pointer uppercase font-bold"
          >
            👑 Admin
          </button>
        </div>
      </div>
    </div>
  );
}
