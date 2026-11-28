// ── 双色球领域模型：号码范围、结构与质合判定 ──
export const RED_COUNT = 6;
export const RED_MIN = 1;
export const RED_MAX = 33;
export const BLUE_MIN = 1;
export const BLUE_MAX = 16;

const SMALL_MAX = 16;
const ZONE1_MAX = 11;
const ZONE2_MAX = 22;

const RED_PRIMES = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31]);

/** 计算红球结构特征（和值 / 跨度 / 奇偶 / 大小 / 三区分布 / 质合 / 各类形态） */
export function structure(red) {
  const sorted = [...red].sort((a, b) => a - b);
  const sum = sorted.reduce((a, b) => a + b, 0);
  const span = sorted[sorted.length - 1] - sorted[0];

  const odd = sorted.filter((n) => n % 2 === 1).length;
  const even = RED_COUNT - odd;
  const small = sorted.filter((n) => n <= SMALL_MAX).length;
  const big = RED_COUNT - small;
  const prime = sorted.filter((n) => RED_PRIMES.has(n)).length;
  const composite = RED_COUNT - prime;
  const z1 = sorted.filter((n) => n <= ZONE1_MAX).length;
  const z2 = sorted.filter((n) => n > ZONE1_MAX && n <= ZONE2_MAX).length;
  const z3 = sorted.filter((n) => n > ZONE2_MAX).length;

  const bigSmallShape = sorted.map((n) => (n <= SMALL_MAX ? '小' : '大')).join('');
  const oddEvenShape = sorted.map((n) => (n % 2 === 1 ? '奇' : '偶')).join('');
  const primeShape = sorted.map((n) => (RED_PRIMES.has(n) ? '质' : '合')).join('');

  return {
    sum, span,
    odd, even, small, big, prime, composite,
    zone: `${z1}:${z2}:${z3}`, z1, z2, z3,
    bigSmallShape, oddEvenShape, primeShape,
  };
}
