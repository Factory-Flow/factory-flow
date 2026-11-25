import type { ToolLogo } from './types';

type ToolTileProps = {
  logo: ToolLogo;
  size?: 'xs' | 'sm' | 'md';
};

const sizes = {
  xs: { tile: 'w-6 h-6 rounded-md', icon: 'w-4 h-4' },
  sm: { tile: 'w-8 h-8 rounded-lg', icon: 'w-4 h-4' },
  md: { tile: 'w-10 h-10 rounded-lg', icon: 'w-5 h-5' },
} as const;

export default function ToolTile({ logo, size = 'md' }: ToolTileProps) {
  const { tile, icon } = sizes[size];

  if (logo.kind === 'image') {
    return (
      <div className={`${tile} overflow-hidden ring-1 ring-line flex-shrink-0`}>
        <img src={logo.src} alt={logo.alt} className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div className={`${tile} ${logo.bg} flex items-center justify-center flex-shrink-0`}>
      <logo.Icon className={`${icon} ${logo.color}`} strokeWidth={1.75} />
    </div>
  );
}
