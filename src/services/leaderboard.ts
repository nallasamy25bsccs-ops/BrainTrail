export interface RankEntry {
  id: string;
  nickname: string;
  avatar: string;
  score: number;
}

export interface FriendlyLeaderboard {
  top3: RankEntry[];
  ownRank: number | null;
  ownScore: number | null;
  teamSolved: number;
  teamGoal: number;
}

/**
 * Friendly leaderboard:
 * - Always shows at most Top 3
 * - Shows the child's own rank
 * - Shows a shared class team goal
 * - Never exposes a bottom list
 */
export function buildFriendlyLeaderboard(
  entries: RankEntry[],
  ownId: string,
  teamSolved: number,
  teamGoal: number,
): FriendlyLeaderboard {
  const sorted = [...entries].sort((a, b) => b.score - a.score);
  const idx = sorted.findIndex((e) => e.id === ownId);
  return {
    top3: sorted.slice(0, 3),
    ownRank: idx === -1 ? null : idx + 1,
    ownScore: idx === -1 ? null : sorted[idx].score,
    teamSolved,
    teamGoal,
  };
}
