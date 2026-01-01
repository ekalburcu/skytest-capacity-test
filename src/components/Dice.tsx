import React from 'react';

interface DiceProps {
  value: number;
  size?: number;
  className?: string;
}

export const Dice: React.FC<DiceProps> = ({ value, size = 100, className = '' }) => {
  const dotSize = size / 5;
  const padding = size / 4;
  const center = size / 2;
  const far = size - padding;

  // Dot positions
  const dots: Record<number, { cx: number; cy: number }[]> = {
    1: [{ cx: center, cy: center }],
    2: [{ cx: padding, cy: padding }, { cx: far, cy: far }],
    3: [{ cx: padding, cy: padding }, { cx: center, cy: center }, { cx: far, cy: far }],
    4: [
      { cx: padding, cy: padding }, { cx: far, cy: padding },
      { cx: padding, cy: far }, { cx: far, cy: far }
    ],
    5: [
      { cx: padding, cy: padding }, { cx: far, cy: padding },
      { cx: center, cy: center },
      { cx: padding, cy: far }, { cx: far, cy: far }
    ],
    6: [
      { cx: padding, cy: padding }, { cx: far, cy: padding },
      { cx: padding, cy: center }, { cx: far, cy: center },
      { cx: padding, cy: far }, { cx: far, cy: far }
    ]
  };

  return (
    <div 
      className={`bg-white rounded-lg shadow-md flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background/Border if needed, but parent div handles it */}
        {dots[value]?.map((dot, i) => (
          <circle key={i} cx={dot.cx} cy={dot.cy} r={dotSize / 2} fill="black" />
        ))}
      </svg>
    </div>
  );
};
