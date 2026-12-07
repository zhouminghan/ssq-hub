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
  let sum = 0;
  let odd = 0;
  let small = 0;
  let prime = 0;
  let z1 = 0;
  let z2 = 0;
  const bigSmallShape = [];
  const oddEvenShape = [];
  const primeShape = [];

  for (const n of sorted) {
    sum += n;
    if (n % 2 === 1) odd++;
    if (n <= SMALL_MAX) small++;
    if (RED_PRIMES.has(n)) prime++;
    if (n <= ZONE1_MAX) z1++;
    else if (n <= ZONE2_MAX) z2++;
    bigSmallShape.push(n <= SMALL_MAX ? '小' : '大');
    oddEvenShape.push(n % 2 === 1 ? '奇' : '偶');
    primeShape.push(RED_PRIMES.has(n) ? '质' : '合');
  }

  const even = RED_COUNT - odd;
  const big = RED_COUNT - small;
  const composite = RED_COUNT - prime;
  const z3 = RED_COUNT - z1 - z2;

  return {
    sum,
    span: sorted[sorted.length - 1] - sorted[0],
    odd, even, small, big, prime, composite,
    zone: `${z1}:${z2}:${z3}`, z1, z2, z3,
    bigSmallShape: bigSmallShape.join(''),
    oddEvenShape: oddEvenShape.join(''),
    primeShape: primeShape.join(''),
  };
}
