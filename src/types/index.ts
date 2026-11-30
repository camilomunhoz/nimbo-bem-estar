export type DrawerMode = 'normal' | 'expanded';

export type NavigationTab = 'home' | 'games' | 'health' | 'social' | 'menu' | 'notifications';

export interface User {
  id: string;
  name: string;
  department: string;
  avatarColor: string;
  avatarBody?: string;
  avatarFace?: string;
  level: number;
  xp: number;
  xpGames: number;
  xpHealth: number;
  xpSocial: number;
  streak: number;
  vacationMode: boolean;
  facialLockEnabled: boolean;
  facialDetectionCompleted: boolean;
  interests: string[];
  selectedMedalIds: string[];
}

export interface Coworker {
  id: string;
  name: string;
  department: string;
  avatarColor: string;
  avatarBody?: string;
  avatarFace?: string;
  level: number;
  xp: number;
  streak: number;
  interests: string[];
  isFriend: boolean;
  friendRequestStatus: 'none' | 'pending' | 'accepted' | 'declined';
  selectedMedalIds: string[];
}

export interface DailyGoal {
  id: string;
  pillar: 'games' | 'health' | 'social';
  title: string;
  description: string;
  xpReward: number;
  progress: number;
  target: number;
  unit: string;
  completed: boolean;
}

export interface SharedGoal {
  title: string;
  description: string;
  currentKm: number;
  targetKm: number;
  deadlineDays: number;
  connectedApps?: string[];
}

export type GameType = 'cobrinha' | 'pong' | 'termo';

export interface GameScore {
  game: GameType;
  score: number;
  timestamp: number;
}

export interface RoundLeaderboardEntry {
  userId: string;
  name: string;
  score: number;
  department: string;
  avatarColor: string;
  avatarBody?: string;
  avatarFace?: string;
}

export interface GameHighscoreEntry {
  id: string;
  game: GameType;
  userId: string;
  name: string;
  score: number;
  department: string;
  avatarColor: string;
  avatarBody?: string;
  avatarFace?: string;
  timestamp: number;
}

export interface GameCycleState {
  nextReleaseTimestamp: number;
  currentGame: GameType;
  playedInCurrentCycle: boolean;
  lastScore: number;
  roundLeaderboard: RoundLeaderboardEntry[];
  globalHighscores?: GameHighscoreEntry[];
}

export interface HealthState {
  calibrated: boolean;
  waterUnit: 'ml';
  waterCount: number;
  waterTarget: number;
  lastWaterTimestamp: number;
  postureScore: number;
  pausesCount: number;
  stretchesCompleted: number;
}

export type InvitationType = 'cafe' | 'almoco' | 'sol' | 'conversa';

export interface SocialInvitation {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatarColor: string;
  senderAvatarBody?: string;
  senderAvatarFace?: string;
  receiverId: string;
  receiverName: string;
  type: InvitationType;
  timestamp: number;
  acceptedAt?: number;
  expiresAt?: number;
  status: 'pending' | 'accepted' | 'completed' | 'expired';
}

export interface UserConnection {
  id: string;
  coworkerId: string;
  sharedXp: number;
  level: number;
  encountersCount: number;
  lastEncounterTimestamp: number;
}

export type MedalTier = 'bronze' | 'silver' | 'gold';

export interface Medal {
  id: string;
  title: string;
  description: string;
  pillar: 'games' | 'health' | 'social' | 'special';
  tier: MedalTier;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  category: 'medal' | 'social' | 'health' | 'system' | 'games';
  goToTab?: NavigationTab;
  goToSubTab?: 'recommendations' | 'connections' | 'invitations';
}

export type TopbarBadgeType = 'xp' | 'levelup' | 'medal';

export interface XpGainBadge {
  id: number;
  type: TopbarBadgeType;
  text: string;
  amount?: number;
  stage: 'enter' | 'exit';
}

export interface AppState {
  isExperienced?: boolean;
  user: User;
  onboardingCompleted: boolean;
  onboardingStep: number;
  drawerOpen: boolean;
  drawerMode: DrawerMode;
  currentTab: NavigationTab;
  coworkers: Coworker[];
  dailyGoals: DailyGoal[];
  sharedGoal: SharedGoal;
  gameCycle: GameCycleState;
  health: HealthState;
  invitations: SocialInvitation[];
  connections: UserConnection[];
  medals: Medal[];
  notifications: NotificationItem[];
}
