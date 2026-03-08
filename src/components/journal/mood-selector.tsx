"use client";

/** Available mood options with Vietnamese labels */
const MOODS = [
  { value: 'happy', emoji: '😊', label: 'Vui' },
  { value: 'peaceful', emoji: '😌', label: 'Bình yên' },
  { value: 'thoughtful', emoji: '🤔', label: 'Suy tư' },
  { value: 'anxious', emoji: '😟', label: 'Lo lắng' },
  { value: 'sad', emoji: '😢', label: 'Buồn' },
] as const;

export type MoodValue = (typeof MOODS)[number]['value'];

interface MoodSelectorProps {
  selected: MoodValue | null;
  onChange: (mood: MoodValue) => void;
}

/** Five-option mood picker with gold ring on selected mood */
export function MoodSelector({ selected, onChange }: MoodSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-star-200/60 mr-1">Tâm trạng:</span>
      {MOODS.map((mood) => {
        const isSelected = selected === mood.value;
        return (
          <button
            key={mood.value}
            onClick={() => onChange(mood.value)}
            title={mood.label}
            className={[
              'flex flex-col items-center gap-0.5 p-2 rounded-xl transition-all duration-200',
              'hover:bg-cosmic-700/60',
              isSelected
                ? 'ring-2 ring-gold-400 bg-cosmic-700/60 ring-offset-1 ring-offset-cosmic-900'
                : 'opacity-60 hover:opacity-100',
            ].join(' ')}
          >
            <span className="text-xl leading-none">{mood.emoji}</span>
            <span className={`text-[10px] font-medium ${isSelected ? 'text-gold-400' : 'text-star-200/60'}`}>
              {mood.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
