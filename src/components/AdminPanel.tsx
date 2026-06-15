/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Trash2, Edit3, Plus, ShieldCheck, Database, BarChart2, Star, Gamepad, Users, FileText, Check, AlertCircle } from "lucide-react";
import { Game, GameCategory, User, Review } from "../types";

interface AdminPanelProps {
  games: Game[];
  onAddGame: (game: Game) => void;
  onUpdateGame: (game: Game) => void;
  onDeleteGame: (gameId: string) => void;
  onBackToHome: () => void;
}

export default function AdminPanel({ games, onAddGame, onUpdateGame, onDeleteGame, onBackToHome }: AdminPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<"analytics" | "games" | "users" | "reviews">("analytics");
  const [registeredUsers, setRegisteredUsers] = useState<User[]>([]);
  const [allReviews, setAllReviews] = useState<Review[]>([]);

  // Games Form states
  const [isEditing, setIsEditing] = useState(false);
  const [formId, setFormId] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formLongDesc, setFormLongDesc] = useState("");
  const [formCategory, setFormCategory] = useState<GameCategory>(GameCategory.RUNNER);
  const [formRating, setFormRating] = useState(4.5);
  const [formThumbnail, setFormThumbnail] = useState("");
  const [formEmbedUrl, setFormEmbedUrl] = useState("");
  const [formNativeId, setFormNativeId] = useState("runner-gold");

  // Load state
  useEffect(() => {
    // Load users
    const users = JSON.parse(localStorage.getItem("gamehub_users_db") || "[]") as User[];
    if (users.length === 0) {
      // Seed initial dummy users for analytics and convenience
      const seedUsers: User[] = [
        { id: "usr_1", username: "ApexPredator", email: "runner@gmail.com", isAdmin: false, favorites: ["subway-surfers"], recentlyPlayed: [], createdAt: "2026-06-01" },
        { id: "usr_2", username: "RacerX", email: "skater@yahoo.com", isAdmin: false, favorites: ["moto-x3m"], recentlyPlayed: [], createdAt: "2026-06-05" },
        { id: "usr_3", username: "GridLord", email: "grid@gmail.com", isAdmin: true, favorites: ["geometry-dash"], recentlyPlayed: [], createdAt: "2026-06-10" }
      ];
      localStorage.setItem("gamehub_users_db", JSON.stringify(seedUsers));
      setRegisteredUsers(seedUsers);
    } else {
      setRegisteredUsers(users);
    }

    // Load reviews
    const reviews = JSON.parse(localStorage.getItem("gamehub_reviews_db") || "[]") as Review[];
    if (reviews.length === 0) {
      // Seed initial reviews
      const seedReviews: Review[] = [
        { id: "rev_1", gameId: "subway-surfers", username: "JakeFan", rating: 5, comment: "Absolutely love the visual fidelity on this site! Seamless running experience.", createdAt: "2026-06-12" },
        { id: "rev_2", gameId: "moto-x3m", username: "BikerBoy", rating: 5, comment: "I performed 4 backflips in the native console and registered a new highscore! Awesome physics.", createdAt: "2026-06-13" },
        { id: "rev_3", gameId: "geometry-dash", username: "RhythmHead", rating: 4, comment: "Hard but really addictive block jumper. Love the soundtrack embedding.", createdAt: "2026-06-14" },
      ];
      localStorage.setItem("gamehub_reviews_db", JSON.stringify(seedReviews));
      setAllReviews(seedReviews);
    } else {
      setAllReviews(reviews);
    }
  }, []);

  const handleCreateOrUpdateGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formEmbedUrl) return;

    const gamePayload: Game = {
      id: isEditing ? formId : formTitle.toLowerCase().replace(/\s+/g, "-"),
      title: formTitle,
      description: formDesc || "Explore and play this awesome unblocked browser game on GameHub.",
      longDescription: formLongDesc || "Play this awesome arcade browser game with premium native overlay simulation.",
      category: formCategory,
      rating: parseFloat(formRating.toString()) || 4.5,
      playCount: isEditing ? (games.find(g => g.id === formId)?.playCount || 500) : 1000,
      thumbnail: formThumbnail || "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=400&q=80",
      embedUrl: formEmbedUrl,
      controls: [
        { key: "Arrow keys / WASD", action: "Navigation Movement" },
        { key: "Spacebar / Click", action: "Jump Action Action" }
      ],
      instructions: [
        "Read controls carefully before launching.",
        "Dodge red boundaries and obstacles in-game to survive longer.",
        "Rate this game and compete on highscores to rank higher!"
      ],
      nativeGameId: formNativeId,
    };

    if (isEditing) {
      onUpdateGame(gamePayload);
      setIsEditing(false);
    } else {
      onAddGame(gamePayload);
    }

    // Reset Form
    setFormId("");
    setFormTitle("");
    setFormDesc("");
    setFormLongDesc("");
    setFormThumbnail("");
    setFormEmbedUrl("");
    setFormNativeId("runner-gold");
  };

  const handleEditTrigger = (game: Game) => {
    setIsEditing(true);
    setFormId(game.id);
    setFormTitle(game.title);
    setFormDesc(game.description);
    setFormLongDesc(game.longDescription);
    setFormCategory(game.category);
    setFormRating(game.rating);
    setFormThumbnail(game.thumbnail);
    setFormEmbedUrl(game.embedUrl);
    setFormNativeId(game.nativeGameId || "runner-gold");
  };

  const handleDeleteUser = (userId: string) => {
    const fresh = registeredUsers.filter(u => u.id !== userId);
    setRegisteredUsers(fresh);
    localStorage.setItem("gamehub_users_db", JSON.stringify(fresh));
  };

  const handleDeleteReview = (reviewId: string) => {
    const fresh = allReviews.filter(r => r.id !== reviewId);
    setAllReviews(fresh);
    localStorage.setItem("gamehub_reviews_db", JSON.stringify(fresh));
  };

  // Aggregate Metrics for Analytics
  const aggregatePlays = games.reduce((acc, g) => acc + g.playCount, 0);
  const activeCount = registeredUsers.length;
  const reviewsCount = allReviews.length;

  return (
    <div className="bg-[#0A0A0F] border border-white/10 rounded-3xl p-6 lg:p-8 max-w-6xl mx-auto animate-fade-in">
      {/* Top Title Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-6 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-brand-cyan/10 border border-brand-cyan/30 text-brand-cyan rounded-2xl shadow-[0_0_15px_rgba(0,242,255,0.15)]">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter flex items-center gap-2">
              Console Dashboard
            </h2>
            <p className="text-xs text-white/40 font-mono tracking-widest uppercase font-bold">Authorized Operations • Access Level 1</p>
          </div>
        </div>
        <button
          onClick={onBackToHome}
          className="text-xs bg-white/5 border border-white/10 text-white hover:bg-white/10 px-5 py-2.5 rounded-full font-bold uppercase transition cursor-pointer"
        >
          Return to Portal
        </button>
      </div>

      {/* Admin subtabs navigation */}
      <div className="flex items-center gap-1 bg-[#050508] p-1.5 rounded-2xl border border-white/10 mb-8 font-mono text-xs font-bold overflow-x-auto">
        <button
          onClick={() => setActiveSubTab("analytics")}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeSubTab === "analytics" ? "bg-brand-cyan text-bg-dark shadow-[0_0_15px_rgba(0,242,255,0.25)] font-black" : "text-white/55 hover:text-white"
          }`}
        >
          <BarChart2 className="w-4 h-4" /> STATS ANALYTICS
        </button>
        <button
          onClick={() => setActiveSubTab("games")}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeSubTab === "games" ? "bg-brand-cyan text-bg-dark shadow-[0_0_15px_rgba(0,242,255,0.25)] font-black" : "text-white/55 hover:text-white"
          }`}
        >
          <Database className="w-4 h-4" /> GAMES DATABASE
        </button>
        <button
          onClick={() => setActiveSubTab("users")}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeSubTab === "users" ? "bg-brand-cyan text-bg-dark shadow-[0_0_15px_rgba(0,242,255,0.25)] font-black" : "text-white/55 hover:text-white"
          }`}
        >
          <Users className="w-4 h-4" /> PLAYER REGISTRY
        </button>
        <button
          onClick={() => setActiveSubTab("reviews")}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeSubTab === "reviews" ? "bg-brand-cyan text-bg-dark shadow-[0_0_15px_rgba(0,242,255,0.25)] font-black" : "text-white/55 hover:text-white"
          }`}
        >
          <FileText className="w-4 h-4" /> REVIEWS MODERATION
        </button>
      </div>

      {/* VIEW SUB-TAB: ANALYTICS */}
      {activeSubTab === "analytics" && (
        <div className="space-y-8 animate-fade-in">
          {/* Metrics summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#050508] p-5 rounded-2xl border border-white/10">
              <span className="block text-[10px] font-mono font-bold text-white/40 uppercase tracking-widest">Platform Playthroughs</span>
              <span className="block text-3xl font-black text-brand-cyan font-mono mt-2">
                {aggregatePlays.toLocaleString()}
              </span>
              <p className="text-xs text-brand-cyan mt-1 flex items-center gap-1 font-mono font-bold uppercase tracking-wider">
                🚀 +4.2% Growth Index
              </p>
            </div>
            
            <div className="bg-[#050508] p-5 rounded-2xl border border-white/10">
              <span className="block text-[10px] font-mono font-bold text-white/40 uppercase tracking-widest">Active Accounts</span>
              <span className="block text-3xl font-black text-brand-purple font-mono mt-2">
                {activeCount} Gamer IDs
              </span>
              <p className="text-xs text-brand-purple mt-1 flex items-center gap-1 font-mono font-bold uppercase tracking-wider">
                🔥 Secure Auth Stable
              </p>
            </div>

            <div className="bg-[#050508] p-5 rounded-2xl border border-white/10">
              <span className="block text-[10px] font-mono font-bold text-white/40 uppercase tracking-widest">Ratings & Reviews</span>
              <span className="block text-3xl font-black text-brand-cyan font-mono mt-2">
                {reviewsCount} Submitted
              </span>
              <p className="text-xs text-white/55 mt-1 flex items-center gap-1 font-mono">
                ⭐ Average Rating: 4.67
              </p>
            </div>
          </div>

          {/* Graphical splits */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Category Performance shares */}
            <div className="bg-[#050508] border border-white/10 p-6 rounded-3xl">
              <h3 className="text-xs font-bold tracking-widest uppercase font-mono text-white/40 mb-4">Plays Split by Game Classification</h3>
              <div className="space-y-4 font-mono text-xs">
                {Object.values(GameCategory).map((cat, idx) => {
                  const matchingGames = games.filter(g => g.category === cat);
                  const playSum = matchingGames.reduce((ac, ga) => ac + ga.playCount, 0);
                  const pct = Math.max(2, (playSum / (aggregatePlays || 1)) * 100);

                  const colors = ["bg-brand-cyan", "bg-brand-purple", "bg-[#00D1FF]", "bg-[#9146FF]", "bg-indigo-500", "bg-brand-cyan/70", "bg-brand-purple/70"];
                  const col = colors[idx % colors.length];

                  return (
                    <div key={cat} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-white/85">
                        <span className="font-bold tracking-tight">{cat}</span>
                        <span className="text-white/40">
                          {playSum.toLocaleString()} ({pct.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="h-2 w-full bg-[#0A0A0F] border border-white/5 rounded-full overflow-hidden">
                        <div className={`h-full ${col} rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Daily Server logs */}
            <div className="bg-[#050508] border border-white/10 p-6 rounded-3xl flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold tracking-widest uppercase font-mono text-white/40 mb-1">Real-Time Engine Latency</h3>
                <p className="text-xs text-white/55 mb-6">Traffic load metrics of GameHub server cells</p>
              </div>

              <div className="space-y-4 font-mono text-xs">
                <div className="flex justify-between items-center bg-[#0A0A0F] p-3 rounded-xl border border-white/5">
                  <span className="text-white/40">Web server core:</span>
                  <span className="text-brand-cyan font-bold font-mono">ONLINE (0 ms delay)</span>
                </div>
                <div className="flex justify-between items-center bg-[#0A0A0F] p-3 rounded-xl border border-white/5">
                  <span className="text-white/40">Iframe loading networks:</span>
                  <span className="text-brand-cyan font-bold font-mono">P2P STABLE</span>
                </div>
                <div className="flex justify-between items-center bg-[#0A0A0F] p-3 rounded-xl border border-white/5">
                  <span className="text-white/40">Local DB Persistence:</span>
                  <span className="text-brand-purple font-bold font-mono">localStorage SINK active</span>
                </div>
              </div>

              <div className="p-3 bg-[#0A0A0F]/60 border border-white/5 rounded-xl mt-4 flex items-start gap-2 text-xs text-white/40 font-mono">
                <AlertCircle className="w-4 h-4 text-brand-cyan flex-shrink-0" />
                <span>Ad-blockers or sandbox constraints may flag outer third-party iframes; we solved this by implementing high-fidelity native canvas alternatives!</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW SUB-TAB: DB CATALOGUE */}
      {activeSubTab === "games" && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 animate-fade-in">
          {/* Left panel: Add/Edit Form */}
          <div className="lg:col-span-2 bg-[#050508] border border-white/10 p-5 rounded-3xl">
            <h3 className="text-xs font-mono font-bold tracking-widest text-brand-cyan mb-4 uppercase">
              {isEditing ? "🔧 UPDATE GAME PARAMETERS" : "➕ REGISTER NEW GAME RECORD"}
            </h3>

            <form onSubmit={handleCreateOrUpdateGame} className="space-y-4">
              <div>
                <label className="block text-[9px] font-mono font-semibold tracking-wider text-white/40 mb-1 uppercase">GAME TITLE</label>
                <input
                  type="text"
                  placeholder="e.g. Pacman Classic"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50"
                  required
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono font-semibold tracking-wider text-white/40 mb-1 uppercase">CLASSIFICATION CATEGORY</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as GameCategory)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50"
                >
                  {Object.values(GameCategory).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-mono font-semibold tracking-wider text-white/40 mb-1 uppercase">RATING SCORING (1.0 - 5.0)</label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={formRating}
                  onChange={(e) => setFormRating(parseFloat(e.target.value))}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50"
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono font-semibold tracking-wider text-white/40 mb-1 uppercase">NATIVE SIMULATOR MODULE</label>
                <select
                  value={formNativeId}
                  onChange={(e) => setFormNativeId(e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50 font-mono"
                >
                  <option value="runner-gold">runner-gold (3D style lane runner)</option>
                  <option value="bike-physics">bike-physics (Moto stunt trial layout)</option>
                  <option value="rhythm-jump">rhythm-jump (Geometry Dash block leap)</option>
                  <option value="fruit-slice">fruit-slice (Fruit Slicing blades)</option>
                  <option value="swing-physics">swing-physics (Stickman hook ropes)</option>
                  <option value="physics-slingshot">physics-slingshot (Sling block destruction)</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-mono font-semibold tracking-wider text-white/40 mb-1 uppercase">UNSPLASH PHOTO URL (THUMBNAIL)</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formThumbnail}
                  onChange={(e) => setFormThumbnail(e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50"
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono font-semibold tracking-wider text-white/40 mb-1 uppercase">SECURE EMBED IFRAME URL</label>
                <input
                  type="url"
                  placeholder="https://game-directory.github.io/"
                  value={formEmbedUrl}
                  onChange={(e) => setFormEmbedUrl(e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50"
                  required
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono font-semibold tracking-wider text-white/40 mb-1 uppercase">SHORT SUMMARY TEXT</label>
                <textarea
                  placeholder="Brief synopsis on game-play"
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50 h-16 resize-none font-sans"
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono font-semibold tracking-wider text-white/40 mb-1 uppercase">LONG DESCRIPTION</label>
                <textarea
                  placeholder="Full background instructions, items to collect, power-ups details..."
                  value={formLongDesc}
                  onChange={(e) => setFormLongDesc(e.target.value)}
                  className="w-full bg-[#0A0A0F] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50 h-24 resize-none font-sans"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  id="admin-submit-btn"
                  className="flex-grow py-3 bg-brand-cyan hover:bg-brand-cyan/95 text-bg-dark font-mono text-xs font-black uppercase tracking-wider rounded-full transition cursor-pointer flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(0,242,255,0.25)]"
                >
                  {isEditing ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  {isEditing ? "SAVE PARAMETERS" : "COMMIT RECORD"}
                </button>
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setFormId("");
                      setFormTitle("");
                      setFormDesc("");
                      setFormThumbnail("");
                      setFormEmbedUrl("");
                    }}
                    className="px-4 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-mono text-xs font-bold rounded-full cursor-pointer"
                  >
                    RESET
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Right panel: Database List */}
          <div className="lg:col-span-3 bg-[#050508] border border-white/10 rounded-3xl overflow-hidden self-start">
            <div className="px-4 py-3 bg-[#0A0A0F] border-b border-white/10 flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-white/40 tracking-wider">ACTIVE GAMES CATALOGUE ({games.length})</span>
            </div>
            <div className="divide-y divide-white/5 max-h-[580px] overflow-y-auto">
              {games.map((g) => (
                <div key={g.id} className="p-4 hover:bg-white/[0.03] transition flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={g.thumbnail} alt={g.title} className="w-10 h-10 object-cover rounded-lg border border-white/10 flex-shrink-0" />
                    <div className="truncate">
                      <h4 className="text-white text-xs font-bold truncate">{g.title}</h4>
                      <span className="text-[10px] text-brand-cyan font-mono block mt-0.5">{g.category} • rated {g.rating} • {g.nativeGameId}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0 font-mono text-xs">
                    <button
                      onClick={() => handleEditTrigger(g)}
                      className="p-2 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-lg transition border border-white/10 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteGame(g.id)}
                      className="p-2 bg-white/5 hover:bg-rose-500/10 text-white/60 hover:text-rose-400 rounded-lg transition border border-white/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW SUB-TAB: PLAYERS */}
      {activeSubTab === "users" && (
        <div className="bg-[#050508] border border-white/10 rounded-3xl overflow-hidden animate-fade-in max-w-3xl mx-auto">
          <div className="px-5 py-4 bg-[#0A0A0F] border-b border-white/10 text-xs font-mono font-bold text-white/40">
            REGISTERED IN-MEMORY PLAYER CLIENTS ({registeredUsers.length})
          </div>
          <div className="divide-y divide-white/5 font-mono text-xs text-white/85">
            {registeredUsers.map((u) => (
              <div key={u.id} className="p-4 flex items-center justify-between hover:bg-white/[0.03] transition gap-4">
                <div>
                  <span className="font-bold text-white text-xs">{u.username}</span>
                  <span className="block text-[10px] text-white/30 mt-1">ID: {u.id} • {u.email} • joined: {u.createdAt}</span>
                </div>
                <div className="flex items-center gap-3">
                  {u.isAdmin ? (
                    <span className="px-2.5 py-0.5 rounded bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/30 text-[10px] font-bold">
                      ADMIN POWER
                    </span>
                  ) : (
                    <button
                      onClick={() => handleDeleteUser(u.id)}
                      className="p-2 bg-white/5 hover:bg-rose-500/10 text-white/60 hover:text-rose-400 rounded-lg border border-white/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW SUB-TAB: REVIEWS */}
      {activeSubTab === "reviews" && (
        <div className="bg-[#050508] border border-white/10 rounded-3xl overflow-hidden animate-fade-in max-w-3xl mx-auto">
          <div className="px-5 py-4 bg-[#0A0A0F] border-b border-white/10 text-xs font-mono font-bold text-white/40">
            REGISTERED REVIEW FEEDBACK SUBMISSIONS ({allReviews.length})
          </div>
          <div className="divide-y divide-white/5 font-sans text-xs">
            {allReviews.map((r) => (
              <div key={r.id} className="p-4 flex items-start justify-between hover:bg-white/[0.03] transition gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-xs">{r.username}</span>
                    <span className="text-white/35 text-[10px] font-mono">on {r.gameId}</span>
                    <span className="flex items-center gap-0.5 text-brand-cyan text-[10px] font-bold">
                      <Star className="w-3 h-3 fill-current" /> {r.rating}
                    </span>
                  </div>
                  <p className="text-white/70 text-xs leading-relaxed max-w-xl">{r.comment}</p>
                  <span className="block text-[9px] font-mono text-white/30">Log entry timestamp: {r.createdAt}</span>
                </div>
                <button
                  onClick={() => handleDeleteReview(r.id)}
                  className="p-2 bg-white/5 hover:bg-rose-500/10 text-white/60 hover:text-rose-400 rounded-lg border border-white/10 flex-shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {allReviews.length === 0 && (
              <div className="p-8 text-center text-white/30 font-mono">
                No user feedback reviews located on database.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
