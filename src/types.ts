/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum GameCategory {
  RUNNER = "Endless Runner",
  RACING = "Racing",
  ACTION = "Action",
  ADVENTURE = "Adventure",
  ARCADE = "Arcade",
  PUZZLE = "Puzzle",
  SPORTS = "Sports",
}

export interface Game {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  category: GameCategory;
  rating: number; // e.g. 4.8
  playCount: number;
  thumbnail: string;
  embedUrl: string; // The Iframe embedding URL
  controls: {
    key: string;
    action: string;
  }[];
  instructions: string[];
  isFeatured?: boolean;
  isTrending?: boolean;
  isNew?: boolean;
  nativeGameId: string; // Map to one of our native canvas-based gameplay engines
}

export interface Review {
  id: string;
  gameId: string;
  username: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface LeaderboardEntry {
  id: string;
  gameId: string;
  gameTitle: string;
  username: string;
  score: number;
  date: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  isAdmin: boolean;
  favorites: string[]; // game IDs
  recentlyPlayed: string[]; // game IDs
  createdAt: string;
}

export interface AnalyticsSummary {
  totalPlays: number;
  activePlayers: number;
  totalReviews: number;
  categoryPlays: Record<GameCategory, number>;
  dailyPlays: { date: string; plays: number }[];
}
