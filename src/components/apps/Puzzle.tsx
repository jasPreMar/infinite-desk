'use client';

import { useState, useCallback } from 'react';

const SIZE = 4;
const TILE_SIZE = 64;

function isSolvable(tiles: number[]): boolean {
  let inversions = 0;
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] === 0) continue;
    for (let j = i + 1; j < tiles.length; j++) {
      if (tiles[j] === 0) continue;
      if (tiles[i] > tiles[j]) inversions++;
    }
  }
  // For a 4x4 puzzle: solvable if (inversions + row of blank from bottom) is even
  const blankIndex = tiles.indexOf(0);
  const blankRowFromBottom = SIZE - Math.floor(blankIndex / SIZE);
  return (inversions + blankRowFromBottom) % 2 === 0;
}

function createShuffledTiles(): number[] {
  const tiles = Array.from({ length: SIZE * SIZE }, (_, i) => i); // 0 = blank
  // Fisher-Yates shuffle
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  if (!isSolvable(tiles)) {
    // Swap first two non-zero tiles to fix parity
    const a = tiles[0] === 0 ? 2 : 0;
    const b = tiles[1] === 0 ? 2 : 1;
    [tiles[a], tiles[b]] = [tiles[b], tiles[a]];
  }
  return tiles;
}

export default function Puzzle() {
  const [tiles, setTiles] = useState<number[]>(() => createShuffledTiles());

  const handleTileClick = useCallback((index: number) => {
    setTiles((prev) => {
      const blankIndex = prev.indexOf(0);
      const row = Math.floor(index / SIZE);
      const col = index % SIZE;
      const blankRow = Math.floor(blankIndex / SIZE);
      const blankCol = blankIndex % SIZE;

      const isAdjacent =
        (Math.abs(row - blankRow) === 1 && col === blankCol) ||
        (Math.abs(col - blankCol) === 1 && row === blankRow);

      if (!isAdjacent) return prev;

      const next = [...prev];
      [next[index], next[blankIndex]] = [next[blankIndex], next[index]];
      return next;
    });
  }, []);

  const isWon = tiles.every((t, i) => (i === tiles.length - 1 ? t === 0 : t === i + 1));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 8 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${SIZE}, ${TILE_SIZE}px)`,
          gridTemplateRows: `repeat(${SIZE}, ${TILE_SIZE}px)`,
          border: '2px solid #000',
          backgroundColor: '#000',
          gap: 2,
        }}
      >
        {tiles.map((tile, index) => (
          <div
            key={tile}
            onClick={() => tile !== 0 && handleTileClick(index)}
            style={{
              width: TILE_SIZE,
              height: TILE_SIZE,
              backgroundColor: tile === 0 ? '#000' : '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-chicago)',
              fontSize: 24,
              fontWeight: 'bold',
              cursor: tile === 0 ? 'default' : 'pointer',
              userSelect: 'none',
              transition: 'all 0.1s ease',
            }}
          >
            {tile !== 0 ? tile : ''}
          </div>
        ))}
      </div>
      {isWon && (
        <div
          style={{
            marginTop: 12,
            fontFamily: 'var(--font-chicago)',
            fontSize: 18,
            fontWeight: 'bold',
          }}
        >
          You solved it!
        </div>
      )}
    </div>
  );
}
