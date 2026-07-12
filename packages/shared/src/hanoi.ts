export type Rod = 'A' | 'B' | 'C';
export type HanoiMove = {disc: number; from: Rod; to: Rod; codeLine: number};

export const generateHanoiMoves = (discCount: number): HanoiMove[] => {
  if (!Number.isInteger(discCount) || discCount < 1 || discCount > 5) {
    throw new Error('Disc count must be an integer between 1 and 5');
  }
  const moves: HanoiMove[] = [];
  const solve = (count: number, from: Rod, to: Rod, spare: Rod) => {
    if (count === 1) {
      moves.push({disc: 1, from, to, codeLine: 3});
      return;
    }
    solve(count - 1, from, spare, to);
    moves.push({disc: count, from, to, codeLine: 7});
    solve(count - 1, spare, to, from);
  };
  solve(discCount, 'A', 'C', 'B');
  return moves;
};
