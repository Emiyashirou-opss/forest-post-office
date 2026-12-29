import React from 'react';

interface SpriteProps {
  size?: number;
  className?: string;
}

/**
 * Helper to render a crisp integer-grid pixel sprite from ASCII art rows.
 * Characters mapped via `palette`; `.` and spaces are transparent.
 */
function PixelGrid({
  rows,
  palette,
  size = 16,
  className,
  label,
}: {
  rows: readonly string[];
  palette: Record<string, string>;
  size?: number;
  className?: string;
  label?: string;
}) {
  const h = rows.length;
  const w = rows[0]?.length ?? h;
  const rects: React.ReactNode[] = [];
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const fill = palette[ch];
      if (!fill) {
        x++;
        continue;
      }
      let span = 1;
      while (x + span < row.length && row[x + span] === ch) span++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={span} height={1} fill={fill} />);
      x += span;
    }
  }
  return (
    <svg
      width={size}
      height={Math.round((size * h) / w)}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      className={className}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      style={{ display: 'block', imageRendering: 'pixelated', flexShrink: 0 }}
    >
      {rects}
    </svg>
  );
}

const STAR_FILLED_ROWS = [
  '......OO......',
  '.....OYYO.....',
  '.....OYYO.....',
  '....OYYYYO....',
  '.OOOOYWYYOOOO.',
  'OYYYYWYYYYYYYO',
  '.OYYYWYYYYYYO.',
  '..OYYYYYYYYO..',
  '...OYYDDYYO...',
  '..OYYD..DYYO..',
  '..OYD....DYO..',
  '.ODDO....ODDO.',
  '.OOO......OOO.',
];

const STAR_EMPTY_ROWS = [
  '......OO......',
  '.....OGGO.....',
  '.....OGGO.....',
  '....OGGGGO....',
  '.OOOOGGGGOOOO.',
  'OGGGGGGGGGGGGO',
  '.OGGGGGGGGGGO.',
  '..OGGGGGGGGO..',
  '...OGGDDGGO...',
  '..OGGD..DGGO..',
  '..OGD....DGO..',
  '.ODDO....ODDO.',
  '.OOO......OOO.',
];

export const PixelStar: React.FC<SpriteProps & { filled: boolean }> = ({
  filled,
  size = 16,
  className,
}) => (
  <PixelGrid
    size={size}
    className={className}
    rows={filled ? STAR_FILLED_ROWS : STAR_EMPTY_ROWS}
    palette={{
      O: '#3a2210',
      Y: '#f4c542',
      W: '#fff4a8',
      D: '#c9881c',
      G: '#ccb996',
    }}
  />
);

export const PixelLogo: React.FC<SpriteProps> = ({ size = 30, className }) => (
  <PixelGrid
    size={size}
    className={className}
    label="森林邮局徽章"
    rows={[
      '....OOOOOOOO....',
      '...ORRRRRRRRO...',
      '..ORRHHRRRRRRO..',
      '.ORRRRRRRRRRRRO.',
      'OOYYYYYYYYYYYYOO',
      '.OCWWWWWWWWWWCO.',
      '.OCWOOOOOOOOOWO.',
      '.OCWOCBBBBBCOWO.',
      '.OCWOCBWWBBCOWO.',
      '.OCWOCBBBBBCOWO.',
      '.OCWOOOOOOOOOWO.',
      '.OCWWWRRRRWWWCO.',
      '.OCWWWRWWRWWWCO.',
      '.ODDDDDDDDDDDDO.',
      '..O..O....O..O..',
      '..OOOO....OOOO..',
    ]}
    palette={{
      O: '#2b1a10',
      R: '#c84b31',
      H: '#ec7c54',
      Y: '#e8b648',
      C: '#f6e7c8',
      W: '#fff7e2',
      B: '#4f86b8',
      D: '#7a4d25',
    }}
  />
);

export const PixelPostman: React.FC<SpriteProps & { bob?: boolean }> = ({
  size = 32,
  className,
  bob = true,
}) => (
  <PixelGrid
    size={size}
    className={`gm-px-postman ${bob ? 'is-bob' : ''} ${className ?? ''}`}
    label="森林小邮差"
    rows={[
      '....OOOOOO....',
      '...OGGGGGGO...',
      '..OGGYYYYGGO..',
      '.OOOGGGGGGOOO.',
      '...OSSSSSSOO..',
      '...OSKSSKSO...',
      '...OSSRRSSO...',
      '..OOGGGGGGOO..',
      '.OGRGYYYYGRGO.',
      '.OGRGGWWGGWGO.',
      '.OOSGGOOGGSOO.',
      '...OBBOOBBO...',
      '..OOOB..BOOO..',
      '..OOOO..OOOO..',
    ]}
    palette={{
      O: '#2b1a10',
      G: '#3f7d47',
      Y: '#f0b940',
      S: '#f4cba4',
      K: '#2b1a10',
      R: '#c84b31',
      W: '#fff7e2',
      B: '#6e4220',
    }}
  />
);

export const PixelEnvelope: React.FC<SpriteProps & { sealed?: boolean }> = ({
  size = 20,
  sealed = true,
  className,
}) => (
  <PixelGrid
    size={size}
    className={className}
    rows={[
      'OOOOOOOOOOOOOO',
      'OCCCCCCCWCCCCO',
      'OCCRWWBWWCRWCO',
      'OCWOCWWWWCOWCO',
      'OCWWOCWWOCWWCO',
      'OCWWWORROWWWCO',
      'OCWWWRHHRWWWCO',
      'OCWDDORRODDWCO',
      'OCDDDDDDDDDDCO',
      'OOOOOOOOOOOOOO',
    ]}
    palette={{
      O: '#2b1a10',
      C: '#f6e7c8',
      W: '#fff9ea',
      D: '#d9c093',
      R: sealed ? '#c84b31' : '#3f7d47',
      H: sealed ? '#ee8361' : '#6eb06b',
      B: '#4f86b8',
    }}
  />
);

export const PixelLock: React.FC<SpriteProps> = ({ size = 14, className }) => (
  <PixelGrid
    size={size}
    className={className}
    rows={[
      '...OOOOOO...',
      '..OYYOOYYO..',
      '..OYO..OYO..',
      '.OOOOOOOOOO.',
      'OBBYYYYYYBBO',
      'OBYWWYYYYBYO',
      'OBYYYOYYYYBO',
      'OBYYYOOYYYBO',
      'OBYYYYYYYYBO',
      'OBDDDDDDDDBO',
      '.OOOOOOOOOO.',
    ]}
    palette={{
      O: '#2b1a10',
      Y: '#d4a348',
      W: '#f7de8d',
      B: '#9e6f2b',
      D: '#704917',
    }}
  />
);

export const PixelSpeaker: React.FC<SpriteProps & { muted?: boolean }> = ({
  size = 18,
  muted = false,
  className,
}) => (
  <PixelGrid
    size={size}
    className={className}
    rows={
      muted
        ? [
            '.....OO.......',
            '....OYO..O..O.',
            '..OOOYO...OO..',
            '.OWWYYO...OO..',
            '.OWWYYO..O..O.',
            '.OWWYYO.......',
            '..OOOYO.......',
            '....OYO.......',
            '.....OO.......',
          ]
        : [
            '.....OO....O..',
            '....OYO..O..O.',
            '..OOOYO...O..O',
            '.OWWYYO.O.O..O',
            '.OWWYYO.O.O..O',
            '.OWWYYO...O..O',
            '..OOOYO..O..O.',
            '....OYO....O..',
            '.....OO.......',
          ]
    }
    palette={{
      O: muted ? '#8f4030' : '#3a2210',
      Y: '#c88d3a',
      W: '#f6e7c8',
    }}
  />
);

export const PixelBook: React.FC<SpriteProps> = ({ size = 16, className }) => (
  <PixelGrid
    size={size}
    className={className}
    rows={[
      '..OOOOOOOOOO.',
      '.ORRRRRRRRRRO',
      '.ORWWWWWWRRRO',
      '.ORRRRRRRRRRO',
      '.ORWWWWWWWRRO',
      '.ORRRRRRRRRRO',
      '.ODCCCCCCCCCO',
      '.OYYYYYYYYYYO',
      '..OOOOOOOOOO.',
    ]}
    palette={{
      O: '#2b1a10',
      R: '#b84b36',
      W: '#fff4d6',
      D: '#7c3020',
      C: '#f6e7c8',
      Y: '#e0b04f',
    }}
  />
);

export const PixelChart: React.FC<SpriteProps> = ({ size = 16, className }) => (
  <PixelGrid
    size={size}
    className={className}
    rows={[
      'O............',
      'O.......OOOO.',
      'O.......OGGO.',
      'O...OOOOOGGO.',
      'O...OBBBO.GO.',
      'O.OOOBBBO.GO.',
      'O.ORRO.BO.GO.',
      'O.ORRO.BO.GO.',
      'OOOOOOOOOOOOO',
    ]}
    palette={{
      O: '#2b1a10',
      R: '#d96528',
      B: '#4f86b8',
      G: '#3f7d47',
    }}
  />
);

export const PixelMapPin: React.FC<SpriteProps> = ({ size = 16, className }) => (
  <PixelGrid
    size={size}
    className={className}
    rows={[
      '..OOOOOOOO..',
      '.OCCCCCCCCO.',
      'OCGGGGGGGRCO',
      'OCGGDGGGGRCO',
      'OCGGGGGRRRCO',
      'OCGGGBBBBRCO',
      'OCGGBBBGGRCO',
      '.OCCCCCCCCO.',
      '..OOOOOOOO..',
    ]}
    palette={{
      O: '#2b1a10',
      C: '#f6e7c8',
      G: '#5fa052',
      D: '#356b38',
      R: '#d96528',
      B: '#5394c4',
    }}
  />
);

export const PixelExit: React.FC<SpriteProps> = ({ size = 16, className }) => (
  <PixelGrid
    size={size}
    className={className}
    rows={[
      '.OOOOOOOO..',
      '.OYYYYYYO..',
      '.OYCCCCYO..',
      '.OYC..CYO..',
      '.OYC..COOO.',
      '.OYC.OYYYYO',
      '.OYC..COOO.',
      '.OYCCCCYO..',
      '.OOOOOOOO..',
    ]}
    palette={{
      O: '#2b1a10',
      Y: '#c88d3a',
      C: '#f6e7c8',
    }}
  />
);

export const PixelArrowDown: React.FC<SpriteProps> = ({ size = 12, className }) => (
  <PixelGrid
    size={size}
    className={className}
    rows={[
      '...OOOO...',
      '...OYYO...',
      '...OYYO...',
      '.OOOWWOOO.',
      'OYYWWWWYYO',
      '.OYYYYYYO.',
      '..OYYYYO..',
      '...OYYO...',
      '....OO....',
    ]}
    palette={{
      O: '#2b1a10',
      Y: '#f0b940',
      W: '#fff4b8',
    }}
  />
);

export const PixelSealStamp: React.FC<SpriteProps & { color?: string }> = ({
  size = 18,
  color = '#c84b31',
  className,
}) => (
  <PixelGrid
    size={size}
    className={className}
    rows={[
      '..OOOOOO..',
      '.ORRRRRRO.',
      'ORRWWWWORO',
      'ORWYYYYWRO',
      'ORWYWWYWRO',
      'ORWYYYYWRO',
      'ORRWWWWORO',
      '.ORRRRRRO.',
      '..OOOOOO..',
    ]}
    palette={{
      O: '#2b1a10',
      R: color,
      W: '#f7d8a8',
      Y: '#f0b940',
    }}
  />
);

export const PixelChat: React.FC<SpriteProps> = ({ size = 14, className }) => (
  <PixelGrid
    size={size}
    className={className}
    rows={[
      '.OOOOOOOOO.',
      'OCCCCCCCCCO',
      'OCOOOCOOOCO',
      'OCCCCCCCCCO',
      'OCOOOOOCCC0',
      'OCCCCCCCCCO',
      '.OOCCOOOOO.',
      '..OCO......',
      '..OO.......',
    ]}
    palette={{
      O: '#2b1a10',
      C: '#fff7e2',
      '0': '#fff7e2',
    }}
  />
);

export const PixelNote: React.FC<SpriteProps & { muted?: boolean }> = ({
  size = 16,
  muted = false,
  className,
}) => (
  <PixelGrid
    size={size}
    className={className}
    rows={
      muted
        ? [
            '.....OOOOOO.',
            '....OYYYYYO.',
            '....OYY..YO.',
            'O...OYY..YO.',
            '.OO.OYY..YO.',
            '..OOOOO..YO.',
            '.OYYOO...OO.',
            'OYYYO.OOO...',
            '.OOO..OOO...',
          ]
        : [
            '.....OOOOOO.',
            '....OYYYYYO.',
            '....OYY..YO.',
            '....OYY..YO.',
            '....OYY..YO.',
            '..OOOOO..YO.',
            '.OYYYO..OOO.',
            'OYYYYO.OYYYO',
            '.OOOO...OOO.',
          ]
    }
    palette={{
      O: muted ? '#7f3728' : '#2b1a10',
      Y: muted ? '#c8a391' : '#f0b940',
    }}
  />
);

export const PixelEmotionBubble: React.FC<{ emotion?: string; size?: number }> = ({
  emotion,
  size = 34,
}) => {
  if (!emotion || emotion === 'none') return null;
  const symbolMap: Record<string, { rows: readonly string[]; palette: Record<string, string> }> = {
    alert: {
      rows: [
        '.OOOOOOOO.',
        'OCCCCCCCCO',
        'OCCCRRCCCO',
        'OCCCRRCCCO',
        'OCCCRRCCCO',
        'OCCCCCCCCO',
        'OCCCRRCCCO',
        'OCCCCCCCCO',
        '.OOCCOOOO.',
        '..OO......',
      ],
      palette: { O: '#2b1a10', C: '#fff4d1', R: '#c84b31' },
    },
    happy: {
      rows: [
        '.OOOOOOOO.',
        'OCCCCCCCCO',
        'OCCGGGGOCC',
        'OCGCCCCGCO',
        'OCGGCCCGG0',
        'OCGGCCCGG0',
        'OCCCCCCCCO',
        'OCCCCCCCCO',
        '.OOCCOOOO.',
        '..OO......',
      ],
      palette: { O: '#2b1a10', C: '#fff4d1', G: '#3f7d47', '0': '#fff4d1' },
    },
    sparkle: {
      rows: [
        '.OOOOOOOO.',
        'OCCCCCCCCO',
        'OCCCOCCCCO',
        'OCCYYYYCCO',
        'OCYWWWYCCO',
        'OCCYYYYCCO',
        'OCCCOCCCCO',
        'OCCCCCCCCO',
        '.OOCCOOOO.',
        '..OO......',
      ],
      palette: { O: '#2b1a10', C: '#fff7e2', Y: '#f0b940', W: '#ffffff' },
    },
    heart: {
      rows: [
        '.OOOOOOOO.',
        'OCCCCCCCCO',
        'OCRRCCRRCO',
        'ORRRRRRRRO',
        'ORRRRRRRRO',
        'OCRRRRRRCO',
        'OCCRRRRCCO',
        'OCCCRRCCCO',
        '.OOCCOOOO.',
        '..OO......',
      ],
      palette: { O: '#2b1a10', C: '#fff4e0', R: '#c84b31' },
    },
    think: {
      rows: [
        '.OOOOOOOO.',
        'OCCCCCCCCO',
        'OCCBBBBBCO',
        'OCCCCBBBCO',
        'OCCCBBCCCO',
        'OCCCCCCCCO',
        'OCCCBBCCCO',
        'OCCCCCCCCO',
        '.OOCCOOOO.',
        '..OO......',
      ],
      palette: { O: '#2b1a10', C: '#edf4fa', B: '#4a89bd' },
    },
    sigh: {
      rows: [
        '.OOOOOOOO.',
        'OCCCCCCCCO',
        'OCCCCCCCCO',
        'OCBGCBGCBO',
        'OCBGCBGCBO',
        'OCCCCCCCCO',
        'OCCCCCCCCO',
        'OCCCCCCCCO',
        '.OOCCOOOO.',
        '..OO......',
      ],
      palette: { O: '#2b1a10', C: '#f2e8d5', B: '#7a634c', G: '#a68d72' },
    },
  };
  const cfg = symbolMap[emotion];
  if (!cfg) return null;
  return <PixelGrid size={size} rows={cfg.rows} palette={cfg.palette} className="gm-emo-bubble" />;
};

export const PixelPostbag: React.FC<SpriteProps> = ({ size = 16, className }) => (
  <PixelGrid
    size={size}
    className={className}
    rows={[
      '...OOOOOO...',
      '..OBOOOOBO..',
      '.OOOOOOOOOO.',
      'OBBYYYYYYBBO',
      'OBYBBBBBBYBO',
      'OBBBOYYOBBBO',
      'OBBBORROBBBO',
      'OBBBDDDDDBBO',
      'OBBBBBBBBBBO',
      '.OOOOOOOOOO.',
    ]}
    palette={{
      O: '#2b1a10',
      B: '#a65a2e',
      D: '#703819',
      Y: '#f0b940',
      R: '#c84b31',
    }}
  />
);

export const PixelKeepsakeIcon: React.FC<{
  id: 'stamp' | 'pinecone' | 'daisy' | 'nut' | 'compass' | 'quill' | 'badge';
  size?: number;
  locked?: boolean;
  className?: string;
}> = ({ id, size = 40, locked = false, className }) => {
  const specs: Record<
    typeof id,
    { rows: readonly string[]; palette: Record<string, string> }
  > = {
    stamp: {
      rows: [
        '.....OOOO.....',
        '....OBHHBO....',
        '....OBBBBO....',
        '.....ODDO.....',
        '.....ODDO.....',
        '...OOOOOOOO...',
        '..OYYYYYYYYO..',
        '.ORRRRRRRRRRO.',
        '.ORRRRRRRRRRO.',
        '..OOOOOOOOOO..',
      ],
      palette: { O: '#2b1a10', B: '#8c552d', H: '#c4834e', D: '#5a3216', Y: '#d9a441', R: '#c84b31' },
    },
    pinecone: {
      rows: [
        '......OO......',
        '.....OGGO.....',
        '....OBHHBO....',
        '...OBDBBDBBO..',
        '..OBHBHHBHBBO.',
        '..OBDBBDBDBBO.',
        '...OBHBHHBBO..',
        '...OBDBBDBBO..',
        '....OBHHBBO...',
        '.....OOOO.....',
      ],
      palette: { O: '#2b1a10', G: '#4a8543', B: '#8c5228', H: '#c98245', D: '#593014' },
    },
    daisy: {
      rows: [
        '...OOWWWOO....',
        '..OWWWYWWWO...',
        '..OWWYYYWWOO..',
        '..OWWWYWWWGO..',
        '...OOWWWOGGO..',
        '.....OGGGGO...',
        '....OGGLGGGO..',
        '...OGGLGGGGO..',
        '..OGGLGOOOOO..',
        '...OOO..ORRO..',
      ],
      palette: { O: '#2b1a10', W: '#fffaf0', Y: '#f4c542', G: '#4c9452', L: '#7cc479', R: '#c84b31' },
    },
    nut: {
      rows: [
        '...OOOOOOOO...',
        '..OYYYYYYYYO..',
        '.OYWWYYYYDDYO.',
        'OYWYYOOOOYYDYO',
        'OYYYYO..OYYDDO',
        'OYYYYO..OYYDDO',
        'OYDYYOOOOYYDYO',
        '.OYDDYYYYDDYO.',
        '..ODDDDDDDDO..',
        '...OOOOOOOO...',
      ],
      palette: { O: '#2b1a10', Y: '#e6b446', W: '#fff0a8', D: '#9c6a1b' },
    },
    compass: {
      rows: [
        '.....OOOO.....',
        '....OYOOYO....',
        '..OOOOOOOOOO..',
        '.OYYCCCCCCYYO.',
        'OYCCCRRRCCCYYO',
        'OYCCCRWCCCCYYO',
        'OYCCCCBCCCCYYO',
        '.OYYCBBBCYYYO.',
        '..ODDDDDDDDO..',
        '...OOOOOOOO...',
      ],
      palette: { O: '#2b1a10', Y: '#e8b648', D: '#9c6a1b', C: '#fff7e2', R: '#c84b31', B: '#4a89bd', W: '#ffffff' },
    },
    quill: {
      rows: [
        '.........OOOO.',
        '.......OOWWWWO',
        '......OWWCCCWO',
        '.....OWWCCWWOO',
        '....OYYCCWWOO.',
        '...OYYCWWOOO..',
        '..OYYOO..ORRO.',
        '.OYYO...ORHHRO',
        'ODDO....ORRRRO',
        '.OO......OOOO.',
      ],
      palette: { O: '#2b1a10', W: '#fffaf0', C: '#e6cfa1', Y: '#d96528', D: '#4a2912', R: '#b83b2a', H: '#ee7c61' },
    },
    badge: {
      rows: [
        '...OOOOOOOO...',
        '..OYYWWWWYYO..',
        '.OYWYYWWYYWYO.',
        '.OYYYWWWWYYYO.',
        '..OYYYYYYYYO..',
        '..OYYRRRRYYO..',
        '.OBBBRRRRBBBO.',
        '.OBBBR..RBBBO.',
        '..OBO....OBO..',
        '...O......O...',
      ],
      palette: { O: '#2b1a10', Y: '#f0b940', W: '#fff4b8', R: '#c84b31', B: '#3f7d47' },
    },
  };

  const spec = specs[id];
  const palette = locked
    ? Object.fromEntries(
        Object.keys(spec.palette).map((k) => [k, k === 'O' ? '#2b1a10' : '#73614d'])
      )
    : spec.palette;
  return (
    <PixelGrid
      size={size}
      rows={spec.rows}
      palette={palette}
      className={className}
    />
  );
};

export type WaxSealTone = 'crimson' | 'emerald' | 'gold' | 'bronze' | 'sky' | 'slate';
export type WaxSealMotif = 'envelope' | 'star' | 'lock' | 'bolt' | 'dot';

const WAX_PALETTES: Record<WaxSealTone, { D: string; B: string; H: string; I: string; E: string }> = {
  crimson: { D: '#63150e', B: '#bc3426', H: '#f0826a', I: '#8f2217', E: '#ffe0cf' },
  emerald: { D: '#173b1d', B: '#3a7a43', H: '#82c785', I: '#26572e', E: '#e0fae0' },
  gold:    { D: '#6e4708', B: '#dca42c', H: '#fff2a3', I: '#a67214', E: '#fffbe0' },
  bronze:  { D: '#4a290f', B: '#b57234', H: '#efb978', I: '#7d4a1b', E: '#ffecd0' },
  sky:     { D: '#193752', B: '#3c78aa', H: '#90c8f5', I: '#29577d', E: '#e6f4ff' },
  slate:   { D: '#382f26', B: '#756657', H: '#ab9c8c', I: '#54483c', E: '#e3d9cc' },
};

/* Scalloped, slightly irregular melted pixel wax seal (22x22) */
const WAX_BASE_ROWS = [
  '.......OOOOOOOO.......',
  '....OOOHHHHHHHHOO.....',
  '..OOHHHBBBBBBBHHHHO...',
  '..OHHBBBBBBBBBBBHHDO..',
  '.OOHBIIIIIIIIIIIIBDO..',
  '.OHBII..........IBDDO.',
  'OOHBI............IBDO.',
  'OHBII............IBDDO',
  'OHBI..............IBDO',
  'OHBI..............IBDO',
  'OHBI..............IBDO',
  'OHBI..............IBDO',
  'OHBI..............IBDO',
  'OHBII............IBDDO',
  'OOBDI............IBDO.',
  '.ODBII..........IBDDO.',
  '.OOBBIIIIIIIIIIIIBDO..',
  '..ODBBBBBBBBBBBBBDO...',
  '...OODBBBBBBBBBBDDO...',
  '....OODDDDDDDDBBDOO...',
  '......OODDD..OODOO....',
  '........OOO...OO......',
];

const WAX_MOTIFS: Record<WaxSealMotif, readonly string[]> = {
  dot: [
    '.....EEEE.....',
    '....EEEEEE....',
    '...EEEEEEEE...',
    '...EEEEEEEE...',
    '....EEEEEE....',
    '.....EEEE.....',
  ],
  envelope: [
    '.EEEEEEEEEEEE.',
    '.E.EE....EE.E.',
    '.E..EE..EE..E.',
    '.E...EEEE...E.',
    '.E..........E.',
    '.EEEEEEEEEEEE.',
  ],
  star: [
    '......EE......',
    '.....EEEE.....',
    '.EEEEEEEEEEEE.',
    '...EEEEEEEE...',
    '..EEE....EEE..',
    '.EE........EE.',
  ],
  lock: [
    '....EEEEEE....',
    '...EE....EE...',
    '..EEEEEEEEEE..',
    '..EEEE..EEEE..',
    '..EEEE..EEEE..',
    '..EEEEEEEEEE..',
  ],
  bolt: [
    '.......EEEE...',
    '.....EEEEE....',
    '...EEEEEEEE...',
    '......EEEE....',
    '....EEEE......',
    '...EE.........',
  ],
};

export const PixelWaxSeal: React.FC<
  SpriteProps & { tone?: WaxSealTone; motif?: WaxSealMotif }
> = ({ tone = 'crimson', motif = 'envelope', size = 34, className }) => {
  const pal = WAX_PALETTES[tone];
  const glyph = WAX_MOTIFS[motif];
  const rows = WAX_BASE_ROWS.map((r, y) => {
    const startIdx = r.indexOf('.');
    if (y >= 8 && y < 14) {
      const m = glyph[y - 8];
      const left = r.slice(0, 4);
      const mid = r
        .slice(4, 18)
        .split('')
        .map((ch, i) => (m[i] === 'E' ? 'E' : ch === '.' ? 'I' : ch))
        .join('');
      const right = r.slice(18);
      return left + mid + right;
    }
    if (startIdx >= 0 && y >= 5 && y <= 15) {
      return r
        .split('')
        .map((ch, x) => (ch === '.' && x >= 4 && x <= 17 ? 'I' : ch))
        .join('');
    }
    return r;
  });
  return (
    <PixelGrid
      size={size}
      rows={rows}
      palette={{ O: '#2b1a10', ...pal }}
      className={className}
    />
  );
};

/* Vintage perforated postage stamp with colored vignette & border (19x16) */
export const PixelPostageStamp: React.FC<
  SpriteProps & { color?: string; locked?: boolean; isStream?: boolean }
> = ({ color = '#3f7d47', locked = false, isStream = false, size = 28, className }) => {
  const fill = locked ? '#8b7d6b' : isStream ? '#3e78aa' : color;
  const hi = locked ? '#aba091' : isStream ? '#85c0ed' : '#f7d98b';
  const rows = isStream
    ? [
        '.O.O.O.O.O.O.O.O.O.',
        'OWWWWWWWWWWWWWWWWWO',
        '.WFFFFFFFFFFFFFFFW.',
        'OWFHHHHHHHHHHHHHFWO',
        '.WFFFFFFFWWFFFFFFW.',
        'OWFFFFFFWWFFFFFFFWO',
        '.WFFFFWWWWWWFFFFFW.',
        'OWFFFFFFFWWFFFFFFWO',
        '.WFFFFFFWWFFFFFFFW.',
        'OWFFFFFWWFFFFFFFFWO',
        '.WFFFFFFFFFFFFFFFW.',
        'OWFHHHHHHHHHHHHHFWO',
        '.WFFFFFFFFFFFFFFFW.',
        'OWWWWWWWWWWWWWWWWWO',
        '.O.O.O.O.O.O.O.O.O.',
      ]
    : [
        '.O.O.O.O.O.O.O.O.O.',
        'OWWWWWWWWWWWWWWWWWO',
        '.WFFFFFFFFFFFFFFFW.',
        'OWFHHHHHHHHHHHHHFWO',
        '.WFFWWFFFFFFFWWFFW.',
        'OWFFFWWFFFFFWWFFFWO',
        '.WFFFFWWFFFWWFFFFW.',
        'OWFFFFFWWFWWFFFFFWO',
        '.WFFFFFFWWWFFFFFFW.',
        'OWFFFFFWWFWWFFFFFWO',
        '.WFFFFWWFFFWWFFFFW.',
        'OWFHHHHHHHHHHHHHFWO',
        '.WFFFFFFFFFFFFFFFW.',
        'OWWWWWWWWWWWWWWWWWO',
        '.O.O.O.O.O.O.O.O.O.',
      ];
  return (
    <PixelGrid
      size={size}
      rows={rows}
      palette={{ O: '#4a311d', W: '#fffaf0', F: fill, H: hi }}
      className={className}
    />
  );
};

/* Map Station Sealed Envelope / Parcel Landmark (34x26) */
export const PixelStationEnvelope: React.FC<{
  state: 'selected' | 'gold' | 'unlocked' | 'locked';
  stageId: number;
  size?: number;
}> = ({ state, stageId, size = 58 }) => {
  const isLocked = state === 'locked';
  const paper = state === 'selected' ? '#fff7dc' : isLocked ? '#d2be9e' : '#f5e6c5';
  const flap = state === 'selected' ? '#f5e0a6' : isLocked ? '#bfa988' : '#e8d0a0';
  const shade = state === 'selected' ? '#e3c373' : isLocked ? '#998263' : '#c9aa76';
  const waxMain =
    state === 'selected'
      ? '#c63626'
      : state === 'gold'
        ? '#dca42c'
        : state === 'unlocked'
          ? '#3b7d45'
          : '#756657';
  const waxHi =
    state === 'selected'
      ? '#f58870'
      : state === 'gold'
        ? '#fff2a3'
        : state === 'unlocked'
          ? '#82c785'
          : '#ab9c8c';
  const waxDark =
    state === 'selected'
      ? '#6e1912'
      : state === 'gold'
        ? '#754d09'
        : state === 'unlocked'
          ? '#1a4221'
          : '#3e352c';
  const stamp =
    state === 'selected'
      ? '#d96528'
      : state === 'gold'
        ? '#3f7d47'
        : state === 'unlocked'
          ? '#4a89bd'
          : '#8a7a68';

  const h = Math.round((size * 26) / 34);

  return (
    <svg
      width={size}
      height={h}
      viewBox="0 0 34 26"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ display: 'block', imageRendering: 'pixelated', flexShrink: 0 }}
    >
      {/* Ribbon tails for selected or full-gold station */}
      {(state === 'selected' || state === 'gold') && (
        <>
          <polygon points="10,20 14,20 12,26 9,24" fill={state === 'gold' ? '#c84b31' : '#d96528'} stroke="#2b1a10" strokeWidth="1" />
          <polygon points="20,20 24,20 25,24 22,26" fill={state === 'gold' ? '#c84b31' : '#d96528'} stroke="#2b1a10" strokeWidth="1" />
        </>
      )}

      {/* Envelope outer casing */}
      <rect x="2" y="3" width="30" height="20" fill="#2b1a10" />
      <rect x="3" y="4" width="28" height="18" fill={paper} />

      {/* Bottom fold crease & inner side triangles */}
      <polygon points="3,22 17,12 31,22" fill={shade} opacity="0.55" />
      <polyline points="3,22 17,13 31,22" fill="none" stroke="#8a6c44" strokeWidth="0.8" />

      {/* Airmail side edge stripe for unlocked/selected */}
      {!isLocked && (
        <>
          <rect x="3" y="4" width="2" height="3" fill="#c84b31" />
          <rect x="3" y="10" width="2" height="3" fill="#3f7d47" />
          <rect x="3" y="16" width="2" height="3" fill="#c84b31" />
        </>
      )}

      {/* Corner postage stamp */}
      <rect x="24" y="5" width="6" height="5" fill="#fffaf0" />
      <rect x="25" y="6" width="4" height="3" fill={stamp} />

      {/* Top V-flap with cast shadow */}
      <polygon points="3,5 31,5 17,15" fill="#2b1a10" opacity="0.22" />
      <polygon points="3,4 31,4 17,14" fill={flap} />
      <polyline points="3,4 17,14 31,4" fill="none" stroke="#2b1a10" strokeWidth="1.2" />

      {/* Criss-crossed hemp twine for locked parcel */}
      {isLocked && (
        <>
          <line x1="17" y1="3" x2="17" y2="23" stroke="#7d5c38" strokeWidth="1.8" />
          <line x1="2" y1="13" x2="32" y2="13" stroke="#7d5c38" strokeWidth="1.8" />
          <line x1="17" y1="3" x2="17" y2="23" stroke="#c9a574" strokeWidth="0.7" />
          <line x1="2" y1="13" x2="32" y2="13" stroke="#c9a574" strokeWidth="0.7" />
        </>
      )}

      {/* Scalloped irregular wax seal at flap center */}
      <path
        d="M14 7 H20 L22 9 V11 L23 13 L21 15 V17 L19 19 H15 L13 17 V15 L11 13 L12 11 V9 Z"
        fill="#2b1a10"
      />
      <path
        d="M14.5 8 H19.5 L21 9.5 V11.5 L22 13 L20.5 14.5 V16.5 L19 18 H15 L13.5 16.5 V14.5 L12 13 L13 11.5 V9.5 Z"
        fill={waxMain}
      />
      <rect x="14" y="9" width="3" height="1" fill={waxHi} />
      <rect x="15" y="17" width="4" height="1" fill={waxDark} />

      {/* Crisp stage numeral stamped in wax */}
      <text
        x="17"
        y="16"
        textAnchor="middle"
        fill={state === 'gold' ? '#2b1a10' : '#fff9ea'}
        fontSize="8"
        fontFamily="'Fusion Pixel 12px Proportional SC', monospace"
      >
        {stageId}
      </text>
    </svg>
  );
};
