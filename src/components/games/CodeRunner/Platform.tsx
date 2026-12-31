import { STAGE_WIDTH } from './Physics';

interface PlatformProps {
  x: number;
  y: number;
  width: number;
  height: number;
  moving?: boolean;
}

export function Platform({ x, y, width, height, moving }: PlatformProps) {
  return (
    <div
      className="absolute"
      style={{
        left: `${(x / STAGE_WIDTH) * 100}%`,
        top: `${y}%`,
        width: `${(width / STAGE_WIDTH) * 100}%`,
        height: `${height}%`,
        background: 'linear-gradient(180deg, #121212, #080808)',
        borderTop: `2px solid ${moving ? '#ebebeb' : '#ebebeb'}`,
        borderLeft: '1px solid #1e1e1e',
        borderRight: '1px solid #1e1e1e',
        boxShadow: moving ? '0 0 10px rgba(235,235,235,0.4)' : 'none',
      }}
    />
  );
}
