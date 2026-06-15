/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { GAMES_DATA } from "./data/games";
import { Game, GameCategory, User } from "./types";
import Navbar from "./components/Navbar";
import HeroBanner from "./components/HeroBanner";
import GameCard from "./components/GameCard";
import Leaderboard from "./components/Leaderboard";
import AdminPanel from "./components/AdminPanel";
import GamePlay from "./components/GamePlay";
import AuthModal from "./components/AuthModal";
import { Gamepad, Trophy, Heart, Flame, ShieldAlert, Sparkles, Star, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentTab, setCurrentTab] = useState<string>("home");
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Load and state keep all games (CRUD-friendly)
  const [games, setGames] = useState<Game[]>([]);

  useEffect(() => {
    // Sync catalog
    const savedCatalog = localStorage.getItem("gamehub_catalog_db");
    if (savedCatalog) {
      setGames(JSON.parse(savedCatalog));
    } else {
      localStorage.setItem("gamehub_catalog_db", JSON.stringify(GAMES_DATA));
      setGames(GAMES_DATA);
    }

    // Load active session from storage if any
    const activeSession = localStorage.getItem("gamehub_active_user");
    if (activeSession) {
      setCurrentUser(JSON.parse(activeSession));
    }
  }, []);

  // Sync session helpers
  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem("gamehub_active_user", JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("gamehub_active_user");
    setCurrentTab("home");
  };

  const handleToggleFavorite = (gameId: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }

    const currentFavorites = currentUser.favorites || [];
    let updatedFavorites: string[];

    if (currentFavorites.includes(gameId)) {
      updatedFavorites = currentFavorites.filter(id => id !== gameId);
    } else {
      updatedFavorites = [...currentFavorites, gameId];
    }

    const updatedUser: User = {
      ...currentUser,
      favorites: updatedFavorites,
    };

    setCurrentUser(updatedUser);
    localStorage.setItem("gamehub_active_user", JSON.stringify(updatedUser));

    // Also persist in globally registered users list
    const usersDB = JSON.parse(localStorage.getItem("gamehub_users_db") || "[]") as User[];
    const idx = usersDB.findIndex(u => u.id === currentUser.id);
    if (idx !== -1) {
      usersDB[idx].favorites = updatedFavorites;
      localStorage.setItem("gamehub_users_db", JSON.stringify(usersDB));
    }
  };

  // CRUD operators
  const handleAddGame = (newGame: Game) => {
    const updated = [newGame, ...games];
    setGames(updated);
    localStorage.setItem("gamehub_catalog_db", JSON.stringify(updated));
  };

  const handleUpdateGame = (updatedGame: Game) => {
    const updated = games.map(g => (g.id === updatedGame.id ? updatedGame : g));
    setGames(updated);
    localStorage.setItem("gamehub_catalog_db", JSON.stringify(updated));
  };

  const handleDeleteGame = (gameId: string) => {
    const updated = games.filter(g => g.id !== gameId);
    setGames(updated);
    localStorage.setItem("gamehub_catalog_db", JSON.stringify(updated));
    if (selectedGame?.id === gameId) {
      setSelectedGame(null);
      setCurrentTab("home");
    }
  };

  const handlePlayGameTrigger = (game: Game) => {
    setSelectedGame(game);
    setSearchQuery("");
    setCurrentTab("play");

    // Push into recently played files
    if (currentUser) {
      const recents = currentUser.recentlyPlayed || [];
      const updated = [game.id, ...recents.filter(id => id !== game.id)].slice(0, 5);
      const updatedUser = { ...currentUser, recentlyPlayed: updated };
      setCurrentUser(updatedUser);
      localStorage.setItem("gamehub_active_user", JSON.stringify(updatedUser));

      const usersDB = JSON.parse(localStorage.getItem("gamehub_users_db") || "[]") as User[];
      const idx = usersDB.findIndex(u => u.id === currentUser.id);
      if (idx !== -1) {
        usersDB[idx].recentlyPlayed = updated;
        localStorage.setItem("gamehub_users_db", JSON.stringify(usersDB));
      }
    }
  };

  // Filter queries logic
  const filteredGames = games.filter((g) => {
    const matchesSearch =
      g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      categoryFilter === "all" || g.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const featuredGamesList = games.filter(g => g.isFeatured).slice(0, 3);
  const trendingGamesList = games.filter(g => g.isTrending).slice(0, 6);
  const newGamesList = games.filter(g => g.isNew).slice(0, 6);

  // Load favorites filtered lists
  const favoriteGamesList = games.filter((g) =>
    currentUser?.favorites?.includes(g.id)
  );

  return (
    <div className="min-h-screen bg-[#050508] text-white flex flex-col font-sans selection:bg-brand-cyan selection:text-bg-dark">
      {/* Dynamic star grid background overlay decoration */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(#00f2ff_1.2px,transparent_1.2px)] [background-size:32px_32px] opacity-10 z-0"></div>

      {/* Header NavBar Component */}
      <Navbar
        currentUser={currentUser}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
        currentTab={currentTab}
        onTabChange={(tab) => {
          setCurrentTab(tab);
          setCategoryFilter("all");
        }}
      />

      {/* Page Routing Stage Canvas */}
      <main className="flex-grow z-10 relative">
        <AnimatePresence mode="wait">
          {/* TAB: PLAY SCREEN DIRECT */}
          {currentTab === "play" && selectedGame && (
            <motion.div
              key="play"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="py-6"
            >
              <GamePlay
                game={selectedGame}
                allGames={games}
                currentUser={currentUser}
                onBack={() => {
                  setSelectedGame(null);
                  setCurrentTab("home");
                }}
                onPlayGame={handlePlayGameTrigger}
                isFavorite={currentUser?.favorites?.includes(selectedGame.id) || false}
                onToggleFavorite={() => handleToggleFavorite(selectedGame.id)}
              />
            </motion.div>
          )}

          {/* TAB: EXPLORE / HOME DASHBOARD */}
          {currentTab === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-12"
            >
              {/* Dynamic featured games hero slider banner */}
              {categoryFilter === "all" && !searchQuery && (
                <HeroBanner
                  featuredGames={featuredGamesList.length > 0 ? featuredGamesList : games.slice(0, 3)}
                  onPlayGame={handlePlayGameTrigger}
                />
              )}

              {/* Dynamic Category filters scrolling row */}
              <div className="space-y-4">
                <span className="block text-xs font-mono font-bold tracking-widest text-white/40 uppercase flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand-cyan" /> Filter by game category
                </span>
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none font-mono text-xs font-bold">
                  <button
                    onClick={() => setCategoryFilter("all")}
                    className={`px-4 py-2 rounded-xl border transition-all duration-150 cursor-pointer ${
                      categoryFilter === "all"
                        ? "bg-brand-cyan text-bg-dark border-brand-cyan/30 shadow-[0_0_15px_rgba(0,242,255,0.25)] font-black"
                        : "bg-white/5 border-white/10 text-white/55 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    🚀 ALL CATEGORIES
                  </button>
                  {Object.values(GameCategory).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-4 py-2 rounded-xl border transition-all duration-150 uppercase cursor-pointer whitespace-nowrap ${
                        categoryFilter === cat
                          ? "bg-brand-cyan text-bg-dark border-brand-cyan/30 shadow-[0_0_15px_rgba(0,242,255,0.25)] font-black"
                          : "bg-white/5 border-white/10 text-white/55 hover:text-white hover:bg-white/10"
                      }`}
                    >
                      🕹️ {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* IF FILTERED OR SEARCHING IN ACTIONS */}
              {(categoryFilter !== "all" || searchQuery) ? (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                    🎯 Match Results ({filteredGames.length})
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredGames.map((game) => (
                      <GameCard
                        key={game.id}
                        game={game}
                        isFavorite={currentUser?.favorites?.includes(game.id) || false}
                        onPlay={() => handlePlayGameTrigger(game)}
                        onToggleFavorite={() => handleToggleFavorite(game.id)}
                      />
                    ))}
                  </div>

                  {filteredGames.length === 0 && (
                    <div className="py-16 text-center text-neutral-500 font-mono">
                      <ShieldAlert className="w-10 h-10 mx-auto text-neutral-600 mb-2 animate-bounce" />
                      We couldn't locate any matching records. Try typing another tag.
                    </div>
                  )}
                </div>
              ) : (
                /* STANDARD HUB DISCOVER GATES LISTS */
                <>
                  {/* Row 1: Trending games */}
                  {trendingGamesList.length > 0 && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h2 className="text-xl font-black text-white tracking-tighter uppercase italic flex items-center gap-2">
                          ⚡ Trending Now <span className="text-[10px] bg-brand-cyan/15 border border-brand-cyan/30 text-brand-cyan font-mono font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">HOT RUNS</span>
                        </h2>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
                        {trendingGamesList.map((game) => (
                          <GameCard
                            key={game.id}
                            game={game}
                            isFavorite={currentUser?.favorites?.includes(game.id) || false}
                            onPlay={() => handlePlayGameTrigger(game)}
                            onToggleFavorite={() => handleToggleFavorite(game.id)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Row 2: Newly Added */}
                  {newGamesList.length > 0 && (
                    <div className="space-y-6">
                      <h2 className="text-xl font-black text-white tracking-tighter uppercase italic flex items-center gap-2">
                        🌟 Fresh Off The Lab <span className="text-[10px] bg-brand-purple/20 border border-brand-purple/40 text-brand-purple font-mono font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">NEW RELEASES</span>
                      </h2>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
                        {newGamesList.map((game) => (
                          <GameCard
                            key={game.id}
                            game={game}
                            isFavorite={currentUser?.favorites?.includes(game.id) || false}
                            onPlay={() => handlePlayGameTrigger(game)}
                            onToggleFavorite={() => handleToggleFavorite(game.id)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Row 3: Standard Directory list */}
                  <div className="space-y-6">
                    <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                      👾 General Arcade Console
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {games.slice(0, 16).map((game) => (
                        <GameCard
                          key={game.id}
                          game={game}
                          isFavorite={currentUser?.favorites?.includes(game.id) || false}
                          onPlay={() => handlePlayGameTrigger(game)}
                          onToggleFavorite={() => handleToggleFavorite(game.id)}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* TAB: LADDERS LEADERBOARD */}
          {currentTab === "leaderboard" && (
            <motion.div
              key="leaderboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="py-10 px-4"
            >
              <Leaderboard
                games={games}
                currentUserId={currentUser?.id}
                onSelectGame={(gameId) => {
                  const targetGame = games.find(g => g.id === gameId);
                  if (targetGame) handlePlayGameTrigger(targetGame);
                }}
              />
            </motion.div>
          )}

          {/* TAB: FAVORITES PANEL */}
          {currentTab === "favorites" && (
            <motion.div
              key="favorites"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-7xl mx-auto px-4 lg:px-8 py-10 space-y-8"
            >
              <div className="flex items-center gap-3 border-b border-white/10 pb-5">
                <div className="p-3 bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan rounded-2xl">
                  <Heart className="w-6 h-6 fill-current animate-pulse" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">My Saved Favourites</h2>
                  <p className="text-xs text-white/40 font-mono uppercase tracking-wide font-bold mt-1">Instantly play bookmarked titles from your personal session shelf</p>
                </div>
              </div>

              {favoriteGamesList.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {favoriteGamesList.map((game) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      isFavorite={true}
                      onPlay={() => handlePlayGameTrigger(game)}
                      onToggleFavorite={() => handleToggleFavorite(game.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center bg-[#050508] border border-white/10 rounded-3xl p-8 max-w-lg mx-auto">
                  <Gamepad className="w-10 h-10 text-brand-cyan/40 mx-auto mb-3 animate-pulse" />
                  <h3 className="text-white font-mono text-sm font-bold uppercase tracking-wide">Your saved container is empty</h3>
                  <p className="text-xs text-white/30 max-w-sm mx-auto leading-relaxed mb-6 mt-1 font-sans">
                    Explore the portal catalog and click the heart icon on any game card to book it securely for instant launch access.
                  </p>
                  <button
                    onClick={() => setCurrentTab("home")}
                    className="px-6 py-3 bg-brand-cyan hover:bg-brand-cyan/95 text-bg-dark font-mono text-xs font-black uppercase tracking-wider rounded-full transition cursor-pointer shadow-[0_0_15px_rgba(0,242,255,0.25)]"
                  >
                    GO EXPLORE CATALOGUE
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB: ADMIN PANELS HUB */}
          {currentTab === "admin" && currentUser?.isAdmin && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="py-10 px-4"
            >
              <AdminPanel
                games={games}
                onAddGame={handleAddGame}
                onUpdateGame={handleUpdateGame}
                onDeleteGame={handleDeleteGame}
                onBackToHome={() => setCurrentTab("home")}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Cyber footer info */}
      <footer className="bg-[#050508] border-t border-white/10 py-6 text-center select-none z-10 relative">
        <p className="text-[10px] font-mono text-white/30 tracking-widest uppercase font-bold">
          GAMEHUB CONTROL CONSOLE © 2026 • ALL SECTORS PROTECTED
        </p>
        <p className="text-[9px] font-mono text-white/20 mt-1 uppercase tracking-wider">
          POWERED BY HTML5 CANVAS ENGINES & HIGH CONTRAST GLASSMOPRHIC WEB SHADERS
        </p>
      </footer>

      {/* Authorization popup modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
