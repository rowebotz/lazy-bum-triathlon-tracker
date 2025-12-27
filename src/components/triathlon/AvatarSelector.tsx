import React from 'react';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
interface AvatarSelectorProps {
  selectedUrl?: string;
  onSelect: (url: string) => void;
}
const AVATAR_OPTIONS = [
  { name: 'Gator', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=gator' },
  { name: 'Sneaker', url: 'https://api.dicebear.com/7.x/shapes/svg?seed=sneaker' },
  { name: 'Cribbage', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix' },
  { name: 'Golf', url: 'https://api.dicebear.com/7.x/shapes/svg?seed=golf' },
  { name: 'Cornhole', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=bag' },
  { name: 'Winter', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Snow' },
  { name: 'Frost', url: 'https://api.dicebear.com/7.x/shapes/svg?seed=frost' },
  { name: 'Knight', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=knight' },
  { name: 'Lodge', url: 'https://api.dicebear.com/7.x/shapes/svg?seed=lodge' },
  { name: 'Bum', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lazy' },
  { name: 'Chill', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=chill' },
  { name: 'Victory', url: 'https://api.dicebear.com/7.x/shapes/svg?seed=win' },
];
export function AvatarSelector({ selectedUrl, onSelect }: AvatarSelectorProps) {
  return (
    <div className="space-y-3">
      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
        Pick Your Team Mascot
      </label>
      <div className="grid grid-cols-4 gap-3">
        {AVATAR_OPTIONS.map((avatar) => {
          const isSelected = selectedUrl === avatar.url;
          return (
            <motion.button
              key={avatar.url}
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(avatar.url)}
              className={cn(
                "relative aspect-square rounded-xl border-2 transition-all overflow-hidden bg-slate-50 p-1",
                isSelected 
                  ? "border-winter-blue ring-2 ring-winter-blue/20 bg-winter-blue/5" 
                  : "border-transparent hover:border-slate-200"
              )}
            >
              <img 
                src={avatar.url} 
                alt={avatar.name} 
                className="w-full h-full object-contain"
              />
              {isSelected && (
                <div className="absolute inset-0 bg-winter-blue/10 flex items-center justify-center">
                  <div className="bg-winter-blue text-white rounded-full p-0.5 shadow-lg">
                    <Check className="w-3 h-3 stroke-[4]" />
                  </div>
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}