import type { AppState, Medal, NotificationItem } from '../types';

export interface MedalEvaluationResult {
  changed: boolean;
  medals: Medal[];
  newNotifications: NotificationItem[];
}

export function evaluateMedals(state: AppState): MedalEvaluationResult {
  const {
    user,
    onboardingCompleted,
    coworkers,
    dailyGoals,
    sharedGoal,
    gameCycle,
    health,
    invitations,
    medals,
  } = state;

  const userHighscores = (gameCycle.globalHighscores || []).filter(
    h => h.userId === user.id
  );

  const maxScoreForGame = (game: 'cobrinha' | 'pong' | 'termo') =>
    userHighscores
      .filter(h => h.game === game)
      .reduce((max, h) => Math.max(max, h.score), 0);

  const distinctGamesPlayed = new Set(userHighscores.map(h => h.game)).size;

  const isOnRoundPodium = gameCycle.roundLeaderboard
    .slice(0, 3)
    .some(e => e.userId === user.id && e.score > 0);

  const completedInvitesByType = (type: 'cafe' | 'almoco' | 'sol' | 'conversa') =>
    invitations.filter(i => i.type === type && i.status === 'completed').length;

  const friendsCount = coworkers.filter(c => c.isFriend).length;
  const crossDeptFriendsCount = coworkers.filter(
    c => c.isFriend && c.department !== user.department
  ).length;

  const computeProgress = (medal: Medal): number => {
    switch (medal.id) {
      // Games
      case 'med-primeira-ficha':
        return userHighscores.length > 0 || gameCycle.playedInCurrentCycle ? 1 : 0;
      case 'med-mestre-cobrinha':
        return maxScoreForGame('cobrinha');
      case 'med-reflexo-pong':
        return maxScoreForGame('pong');
      case 'med-lexico-termo':
        return userHighscores.some(h => h.game === 'termo' && h.score > 0) ? 1 : 0;
      case 'med-triatleta-arcade':
        return distinctGamesPlayed;
      case 'med-pausa-ludica':
        return userHighscores.length;
      case 'med-top-escritorio':
        return isOnRoundPodium ? 1 : 0;
      case 'med-lenda-arcade':
        return user.xpGames;

      // Health
      case 'med-primeiro-gole':
        return health.waterCount > 0 ? 1 : 0;
      case 'med-postura-alinhada':
        return health.calibrated ? 1 : 0;
      case 'med-primeiro-alongamento':
        return health.stretchesCompleted > 0 ? 1 : 0;
      case 'med-hidratado':
        return health.waterCount >= health.waterTarget ? Math.max(medal.progress, 1) : medal.progress;
      case 'med-micropausa-ativa':
        return health.pausesCount;
      case 'med-elasticidade-plena':
        return health.stretchesCompleted;
      case 'med-ergonomia-ouro':
        return health.calibrated && health.postureScore >= 85
          ? Math.max(medal.progress, 1)
          : medal.progress;
      case 'med-guardiao-saude':
        return user.xpHealth;

      // Social
      case 'med-afinidades':
        return user.interests.length > 0 ? 1 : 0;
      case 'med-primeiro-convite':
        return invitations.some(i => i.senderId === user.id) ? 1 : 0;
      case 'med-laco-inicial':
        return friendsCount;
      case 'med-almoco-companhia':
        return completedInvitesByType('almoco');
      case 'med-banho-de-sol':
        return completedInvitesByType('sol');
      case 'med-cafe-amigo':
        return completedInvitesByType('cafe');
      case 'med-embaixador':
        return crossDeptFriendsCount;
      case 'med-tecelao-social':
        return user.xpSocial;

      // Special
      case 'med-primeiro-passo':
        return onboardingCompleted ? 1 : 0;
      case 'med-rotina-firme':
        return user.streak;
      case 'med-trio-diario':
        return dailyGoals.length >= 3 && dailyGoals.every(g => g.completed) ? 1 : 0;
      case 'med-semana-equilibrio':
        return user.streak;
      case 'med-volta-ao-mundo': {
        const kmSteps = Math.floor((sharedGoal.currentKm / Math.max(1, sharedGoal.targetKm)) * 10);
        const appBonus = sharedGoal.connectedApps?.length || 0;
        return kmSteps + appBonus;
      }
      case 'med-equilibrio-total':
        return user.level;

      default:
        return medal.progress;
    }
  };

  let changed = false;
  const newNotifications: NotificationItem[] = [];
  const now = Date.now();

  const updatedMedals = medals.map(medal => {
    const computed = Math.min(medal.maxProgress, Math.max(medal.progress, computeProgress(medal)));
    const shouldUnlock = medal.unlocked || computed >= medal.maxProgress;

    if (computed !== medal.progress || shouldUnlock !== medal.unlocked) {
      changed = true;
      if (!medal.unlocked && shouldUnlock) {
        newNotifications.push({
          id: `notif-medal-${medal.id}-${now}`,
          title: 'Nova medalha conquistada',
          message: `Você desbloqueou "${medal.title}": ${medal.description}`,
          timestamp: now,
          read: false,
          category: 'medal',
          goToTab: 'home',
        });
      }
      return {
        ...medal,
        progress: shouldUnlock ? medal.maxProgress : computed,
        unlocked: shouldUnlock,
      };
    }

    return medal;
  });

  return {
    changed,
    medals: updatedMedals,
    newNotifications,
  };
}
