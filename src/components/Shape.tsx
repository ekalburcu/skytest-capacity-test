import React from 'react';

export type ShapeConfig = boolean[];

interface ShapeProps {
    config: ShapeConfig;
    size?: number;
    color?: string;
    className?: string;
}

// Define segments as [x1, y1, x2, y2] relative to 100x100 grid
// 14-segment style + extra for complexity if needed
const SEGMENTS = [
    [10, 10, 90, 10],   // 0: Top Horiz
    [90, 10, 90, 50],   // 1: Top Right Vert
    [90, 50, 90, 90],   // 2: Bot Right Vert
    [90, 90, 10, 90],   // 3: Bot Horiz
    [10, 90, 10, 50],   // 4: Bot Left Vert
    [10, 50, 10, 10],   // 5: Top Left Vert
    [10, 50, 90, 50],   // 6: Mid Horiz
    [10, 10, 50, 50],   // 7: Top Left Diag
    [50, 10, 50, 50],   // 8: Top Mid Vert
    [90, 10, 50, 50],   // 9: Top Right Diag
    [10, 90, 50, 50],   // 10: Bot Left Diag
    [50, 90, 50, 50],   // 11: Bot Mid Vert
    [90, 90, 50, 50],   // 12: Bot Right Diag
];

export const TOTAL_SEGMENTS = SEGMENTS.length;

export const Shape: React.FC<ShapeProps> = ({ config, size = 100, color = '#8B0000', className = '' }) => {
    const strokeWidth = size / 12;

    return (
        <div className={`inline-block ${className}`} style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox="0 0 100 100">
                {/* Background for segments (faint grey) - optional, maybe just active ones */}
                {SEGMENTS.map((seg, i) => (
                    <line
                        key={`bg-${i}`}
                        x1={seg[0]} y1={seg[1]} x2={seg[2]} y2={seg[3]}
                        stroke="#e5e7eb"
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                    />
                ))}
                {/* Active segments */}
                {SEGMENTS.map((seg, i) => (
                    config[i] && (
                        <line
                            key={`fg-${i}`}
                            x1={seg[0]} y1={seg[1]} x2={seg[2]} y2={seg[3]}
                            stroke={color}
                            strokeWidth={strokeWidth}
                            strokeLinecap="round"
                        />
                    )
                ))}
            </svg>
        </div>
    );
};
