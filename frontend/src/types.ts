export interface GitHubProfile {
  username: string;
  name: string;
  avatarUrl: string;
  bio: string;
  company: string | null;
  blog: string | null;
  location: string | null;
  followers: number;
  following: number;
  publicRepos: number;
  createdAt: string;
  gitScore: number;
  developerLevel: string;
  rank?: number;
  aiInsight?: string;
  
  // Custom statistics
  totalStars: number;
  totalForks: number;
  totalCommits: number;
  totalPRs: number;
  contributionStreak?: number;
  topLanguages: LanguageStat[];
  monthlyCommits: CommitMonthStat[];
  repositories?: RepositoryData[];
  contributionCalendar?: ContributionData;
  readme?: string | null;
  orgs?: { login: string; avatarUrl: string }[];
  recentPRs?: { title: string; url: string; state: string; createdAt: string }[];
  followerList?: { login: string; avatarUrl: string }[];
}

export interface LanguageStat {
  name: string;
  value: number; // percentage or lines
  color: string;
}

export interface CommitMonthStat {
  month: string;
  commits: number;
}

export interface ContributionCell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ContributionData {
  total: number;
  cells: ContributionCell[];
}

export interface RepositoryData {
  id: number;
  name: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  size: number; // in KB
  updatedAt: string;
  url: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface LeaderboardEntry {
  username: string;
  name: string;
  avatarUrl: string;
  gitScore: number;
  developerLevel: string;
  followers: number;
  totalStars: number;
  updatedAt: string;
  rank?: number;
  publicRepos?: number;
  totalCommits?: number;
  topLanguage?: string;
}

export interface CompareResult {
  player1: GitHubProfile;
  player2: GitHubProfile;
  metrics: {
    label: string;
    key: keyof GitHubProfile;
    val1: number | string;
    val2: number | string;
    winner: 1 | 2 | 0; // 0 for draw
  }[];
}
