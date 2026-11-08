import React, { useMemo } from 'react';
import type { Medal as MedalType } from '../../types';
import { Medal } from './Medal';
import { EMPTY_SLOT_MARKUP } from '../../data/medalRegistry';
import { X } from 'lucide-react';

interface FeaturedMedalsSlotsProps {
  medals: MedalType[];
  selectedMedalIds: string[];
  maxSlots?: number;
  onRemoveMedal?: (medalId: string) => void;
  onClickDisplay?: () => void;
  forceUnlocked?: boolean;
  className?: string;
  isEditable?: boolean;
}

export const FeaturedMedalsSlots: React.FC<FeaturedMedalsSlotsProps> = ({
  medals,
  selectedMedalIds,
  maxSlots = 4,
  onRemoveMedal,
  onClickDisplay,
  forceUnlocked = false,
  className = '',
  isEditable = false,
}) => {
  const medalMap = useMemo(() => {
    const map = new Map<string, MedalType>();
    medals.forEach(m => map.set(m.id, m));
    return map;
  }, [medals]);

  // Garante uma linha enxuta com exatamente maxSlots (4 posicoes)
  const slots = useMemo(() => {
    const result: (MedalType | null)[] = [];
    for (let i = 0; i < maxSlots; i++) {
      const id = selectedMedalIds[i];
      if (id && medalMap.has(id)) {
        result.push(medalMap.get(id)!);
      } else {
        result.push(null);
      }
    }
    return result;
  }, [selectedMedalIds, maxSlots, medalMap]);

  return (
    <div
      className={`grid grid-cols-4 gap-2 sm:gap-2.5 items-center w-full select-none ${className}`}
      onClick={onClickDisplay}
    >
      {slots.map((medal, index) => {
        if (medal) {
          return (
            <div
              key={medal.id}
              className="relative aspect-[5/7] w-full flex items-center justify-center group"
              title={medal.title}
            >
              {/* Botao X de remocao exclusivo para desmarcar na pagina expandida */}
              {isEditable && onRemoveMedal && (
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    onRemoveMedal(medal.id);
                  }}
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white border border-calm-300 text-calm-400 hover:text-red-600 hover:border-red-300 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm z-20 cursor-pointer"
                  title="Remover dos destaques"
                  aria-label="Remover dos destaques"
                >
                  <X size={11} strokeWidth={2.5} />
                </button>
              )}

              {/* Medalha apresentada estritamente BARE, ampliada e sem titulos ou molduras */}
              <div className="w-full h-full flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                <Medal
                  seed={medal.id}
                  tier={medal.tier}
                  unlocked={forceUnlocked ? true : medal.unlocked}
                  size="full"
                />
              </div>
            </div>
          );
        }

        // Slot Vazio: renderizado exclusivamente com o SVG nativo VAZIO.svg
        return (
          <div
            key={`empty-slot-${index}`}
            className="aspect-[5/7] w-full flex items-center justify-center select-none"
            aria-label="Slot disponivel"
          >
            <svg
              viewBox="0 0 500 700"
              className="w-full h-full opacity-35 hover:opacity-50 transition-opacity drop-shadow-2xs"
              xmlns="http://www.w3.org/2000/svg"
              dangerouslySetInnerHTML={{ __html: EMPTY_SLOT_MARKUP }}
            />
          </div>
        );
      })}
    </div>
  );
};

export default FeaturedMedalsSlots;
