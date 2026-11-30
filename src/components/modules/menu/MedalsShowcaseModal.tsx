import React, { useState, useMemo } from 'react';
import { useApp } from '../../../context/AppContext';
import type { Medal as MedalType, MedalTier } from '../../../types';
import { Modal } from '../../ui/Modal';
import { ProgressBar } from '../../ui/ProgressBar';
import { Medal } from '../../ui/Medal';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { FeaturedMedalsSlots } from '../../ui/FeaturedMedalsSlots';
import { Award, Lock, Pin, Sparkles } from 'lucide-react';

interface MedalsShowcaseModalProps {
  onClose: () => void;
  zIndex?: number;
}

const MAX_FEATURED_SLOTS = 4;

type MedalPillarFilter = MedalType['pillar'] | 'all';

const PILLAR_LABELS: Record<MedalType['pillar'], string> = {
  games: 'Jogos',
  health: 'Saúde',
  social: 'Social',
  special: 'Especiais',
};

const PILLAR_FILTER_OPTIONS: { value: MedalPillarFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'games', label: 'Jogos' },
  { value: 'health', label: 'Saúde' },
  { value: 'social', label: 'Social' },
  { value: 'special', label: 'Especiais' },
];

export const MedalsShowcaseModal: React.FC<MedalsShowcaseModalProps> = ({ onClose, zIndex }) => {
  const { state, updateUser } = useApp();
  const { medals, user } = state;

  const [activeTier, setActiveTier] = useState<MedalTier | 'all'>('all');
  const [activePillar, setActivePillar] = useState<MedalPillarFilter>('all');

  const selectedMedalIds = useMemo(() => {
    return user.selectedMedalIds || [];
  }, [user.selectedMedalIds]);

  const tierColors: Record<MedalTier, { text: string; bg: string; border: string; label: string }> = {
    bronze: { text: 'text-amber-800', bg: 'bg-amber-100/70', border: 'border-amber-300/60', label: 'Bronze' },
    silver: { text: 'text-slate-700', bg: 'bg-slate-200/70', border: 'border-slate-300/70', label: 'Prata' },
    gold: { text: 'text-yellow-800', bg: 'bg-yellow-100/70', border: 'border-yellow-300/70', label: 'Ouro' },
  };

  const filteredMedals = useMemo(() => {
    return medals.filter(m => {
      const tierMatch = activeTier === 'all' || m.tier === activeTier;
      const pillarMatch = activePillar === 'all' || m.pillar === activePillar;
      return tierMatch && pillarMatch;
    });
  }, [medals, activeTier, activePillar]);

  // Ordenacao: destacadas fixadas no topo, seguidas pelas desbloqueadas e bloqueadas
  const sortedMedals = useMemo(() => {
    return [...filteredMedals].sort((a, b) => {
      const aSelected = selectedMedalIds.includes(a.id);
      const bSelected = selectedMedalIds.includes(b.id);

      if (aSelected && !bSelected) return -1;
      if (!aSelected && bSelected) return 1;

      if (a.unlocked && !b.unlocked) return -1;
      if (!a.unlocked && b.unlocked) return 1;

      return 0;
    });
  }, [filteredMedals, selectedMedalIds]);

  const unlockedCount = useMemo(() => {
    return medals.filter(m => m.unlocked).length;
  }, [medals]);

  // Alterna o status de destaque de uma conquista
  const handleToggleMedal = (medalId: string) => {
    const medal = medals.find(m => m.id === medalId);
    if (!medal || !medal.unlocked) return;

    let nextSelected: string[];
    if (selectedMedalIds.includes(medalId)) {
      nextSelected = selectedMedalIds.filter(id => id !== medalId);
    } else {
      if (selectedMedalIds.length >= MAX_FEATURED_SLOTS) {
        // Remove a primeira e adiciona a nova para respeitar o limite visual de slots
        nextSelected = [...selectedMedalIds.slice(1), medalId];
      } else {
        nextSelected = [...selectedMedalIds, medalId];
      }
    }

    updateUser({ selectedMedalIds: nextSelected });
  };

  const handleRemoveMedal = (medalId: string) => {
    const nextSelected = selectedMedalIds.filter(id => id !== medalId);
    updateUser({ selectedMedalIds: nextSelected });
  };

  return (
    <Modal
      id="medals-showcase-expanded-modal"
      title="Medalhas e Conquistas"
      subtitle="Quadro geral e conquistas desbloqueadas"
      icon={
        <div className="w-6 h-6 rounded-md bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
          <Award size={14} />
        </div>
      }
      onClose={onClose}
      zIndex={zIndex}
      contentClassName="flex-1 flex overflow-hidden bg-white min-h-0"
      headerRight={
        <SegmentedControl<MedalTier | 'all'>
          value={activeTier}
          onChange={setActiveTier}
          options={[
            { value: 'all', label: 'Todas' },
            { value: 'bronze', label: 'Bronze' },
            { value: 'silver', label: 'Prata' },
            { value: 'gold', label: 'Ouro' },
          ]}
        />
      }
    >
      {/* Coluna Esquerda: Vitrine de Destaques do Jogador (~300px) */}
      <aside className="w-72 sm:w-80 border-r border-calm-200/80 bg-calm-50/70 p-3 sm:p-4 flex flex-col justify-between shrink-0 overflow-y-auto min-h-0">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between pb-1 border-b border-calm-200/60">
            <div className="flex items-center gap-1.5">
              <Sparkles size={14} className="text-amber-600" />
              <h4 className="text-xs font-semibold text-calm-900">
                Medalhas em Destaque
              </h4>
            </div>
            <span className="text-[10px] font-mono text-calm-500">
              {selectedMedalIds.length}/{MAX_FEATURED_SLOTS}
            </span>
          </div>

          {/* Linha enxuta de medalhas bare e slots vazios com VAZIO.svg */}
          <FeaturedMedalsSlots
            medals={medals}
            selectedMedalIds={selectedMedalIds}
            maxSlots={MAX_FEATURED_SLOTS}
            onRemoveMedal={handleRemoveMedal}
            isEditable={true}
          />
        </div>

        {/* Rodape com orientacao sutil de interacao */}
        <div className="pt-3 mt-3 border-t border-calm-200/70 text-center">
          <p className="text-[10px] text-calm-500 leading-tight">
            Clique em qualquer conquista desbloqueada para fixa-la nos seus destaques publicos.
          </p>
        </div>
      </aside>

      {/* Coluna Direita: Listagem Filtrada de Conquistas */}
      <section className="flex-1 flex flex-col p-4 bg-white overflow-hidden min-h-0">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-calm-200/70 shrink-0">
          <div className="flex items-center gap-1.5">
            <Award size={15} className="text-amber-600" />
            <h4 className="text-xs font-semibold text-calm-900">
              Quadro de Conquistas
            </h4>
          </div>
          <span className="text-[10px] text-calm-500 font-medium">
            {unlockedCount} de {medals.length} desbloqueadas
          </span>
        </div>

        {/* Filtro por area/pilar */}
        <div className="flex items-center gap-1.5 pb-2.5 mb-1 shrink-0 overflow-x-auto">
          {PILLAR_FILTER_OPTIONS.map(option => {
            const isActive = activePillar === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setActivePillar(option.value)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-medium transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-calm-800 text-white'
                    : 'bg-calm-100 text-calm-600 hover:bg-calm-200/70'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Lista de Conquistas com exibicao ludica e medalhas bare */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 min-h-0">
          {sortedMedals.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-center p-4 text-calm-400">
              <p className="text-xs font-medium">Nenhuma medalha nesta categoria.</p>
            </div>
          ) : (
            sortedMedals.map(medal => {
              const isUnlocked = medal.unlocked;
              const isSelected = selectedMedalIds.includes(medal.id);
              const colors = tierColors[medal.tier] || tierColors.bronze;

              return (
                <div
                  key={medal.id}
                  onClick={() => {
                    if (isUnlocked) {
                      handleToggleMedal(medal.id);
                    }
                  }}
                  className={`p-3 rounded-2xl border transition-all duration-200 flex items-center gap-3 ${
                    isUnlocked ? 'cursor-pointer' : 'cursor-default'
                  } ${
                    isSelected
                      ? 'bg-amber-50/50 border-amber-300 ring-1 ring-amber-300/50 shadow-soft'
                      : isUnlocked
                      ? 'bg-white hover:bg-calm-50/80 border-calm-200/90 shadow-soft'
                      : 'bg-calm-50/40 border-calm-200/50 opacity-60'
                  }`}
                  title={
                    isUnlocked
                      ? isSelected
                        ? 'Clique para remover do destaque'
                        : 'Clique para destacar esta medalha'
                      : 'Conquista ainda bloqueada'
                  }
                >
                  {/* Medalha apresentada de forma BARE, organica e ludica */}
                  <div className="relative shrink-0 flex items-center justify-center w-16 aspect-[5/7] select-none">
                    <Medal
                      seed={medal.id}
                      tier={medal.tier}
                      unlocked={isUnlocked}
                      size="full"
                    />
                    {!isUnlocked && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-6 h-6 rounded-full bg-calm-900/60 backdrop-blur-xs flex items-center justify-center text-white shadow-xs">
                          <Lock size={12} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Informacoes da Conquista */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h4 className="text-xs font-bold text-calm-900 truncate">
                          {medal.title}
                        </h4>
                        <span
                          className={`text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.2 rounded border shrink-0 ${colors.bg} ${colors.text} ${colors.border}`}
                        >
                          {colors.label}
                        </span>
                        <span className="text-[9px] font-medium px-1.5 py-0.2 rounded bg-calm-100 text-calm-600 border border-calm-200/70 shrink-0">
                          {PILLAR_LABELS[medal.pillar]}
                        </span>
                      </div>

                      {/* Indicador e acao de destaque */}
                      {isUnlocked && (
                        <div
                          className={`flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full transition-colors shrink-0 ${
                            isSelected
                              ? 'bg-amber-100 text-amber-900 border border-amber-300 font-semibold'
                              : 'text-calm-400 hover:text-amber-700 bg-calm-100/60'
                          }`}
                        >
                          <Pin
                            size={11}
                            className={`transition-transform ${
                              isSelected ? 'fill-amber-600 text-amber-600 rotate-45' : 'rotate-45'
                            }`}
                          />
                          <span>{isSelected ? 'Destacada' : 'Destacar'}</span>
                        </div>
                      )}
                    </div>

                    <p className="text-[11px] text-calm-500 mt-1 leading-snug">
                      {medal.description}
                    </p>

                    <div className="mt-2.5">
                      <div className="flex justify-between text-[10px] text-calm-500 mb-1 font-mono">
                        <span>Progresso</span>
                        <span>
                          {medal.progress} / {medal.maxProgress}
                        </span>
                      </div>
                      <ProgressBar
                        value={medal.progress}
                        max={medal.maxProgress}
                        color={isUnlocked ? 'sage' : 'slate'}
                        height="sm"
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </Modal>
  );
};

export default MedalsShowcaseModal;
