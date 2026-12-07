// ── 期号 / 日期格式化 ──
export const pad2 = (n) => String(n).padStart(2, '0');

/** 期号 → 年份（"2024055" → "2024"） */
export const issueYear = (issue) => String(issue).slice(0, 4);
/** 期号 → 期内序号（"2024055" → "055"） */
export const issueSeq = (issue) => String(issue).slice(4);

/** 双色球开奖星期（周日=0）：每周二、四、日 */
export const DRAW_WEEKDAYS = [0, 2, 4];

/**
 * 推算下一期期号，处理跨年进位
 * @param {string} latestIssue  最新已开期号，如 "2025158"
 * @param {Object} idx          history_index.json 内容
 * @returns {string}            7 位下期期号
 *
 * 规则：
 * - 若 latest 序号 < 当年总期数（count）→ 同年序号 + 1（保险，理论不会发生）
 * - 若 latest 序号 == 当年总期数 → 视为今年最后一期，下期为下一年 001
 *   （仅当 idx.years 已收录次年时进位；否则保守同年 +1，等下次抓取自然纠正）
 * - 若 latest 序号 > count（index 还没刷新）→ 同年 +1 兜底
 */
export function nextIssue(latestIssue, idx, nextDate = null) {
  const year = issueYear(latestIssue);
  const seq = Number(issueSeq(latestIssue));
  if (nextDate && issueYear(nextDate) !== year) return `${issueYear(nextDate)}001`;
  const yearEntry = idx?.years?.find((y) => String(y.year) === year);
  const count = yearEntry?.count ?? Infinity;

  if (seq >= count) {
    const nextYear = String(Number(year) + 1);
    const hasNextYear = idx?.years?.some((y) => String(y.year) === nextYear);
    if (hasNextYear) return `${nextYear}001`;
    // 次年还没数据：保守用同年 +1，下次刷新自然纠正
  }
  return `${year}${String(seq + 1).padStart(3, '0')}`;
}

/**
 * 推算下一期开奖日期，考虑春节等特殊节假日停售
 * @param {string} latestDate 最新开奖日期，格式 "YYYY-MM-DD"
 * @returns {string} 下期开奖日期，格式 "YYYY-MM-DD"
 */
export function nextDrawDate(latestDate, pauseWindows = []) {
  // 用本地 midnight 解析，避免 `new Date('YYYY-MM-DD')` 解析为 UTC midnight
  // 导致非 UTC+8 时区 getDate()/getDay() 差一天
  if (typeof latestDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(latestDate)) return '';
  const [y, m, d] = latestDate.split('-').map(Number);
  const nextDay = new Date(y, m - 1, d);

  // 从最新一期之后找下一个开奖日（周二、四、日）。
  do {
    nextDay.setDate(nextDay.getDate() + 1);
  } while (!DRAW_WEEKDAYS.includes(nextDay.getDay()));

  // 配置了官方/临时停售窗口时跳过停售日期，再落到下一个开奖日。
  const isPaused = (value) => {
    const text = formatDate(value);
    return pauseWindows.some((window) => window.start <= text && text <= window.end);
  };
  while (isPaused(nextDay)) {
    nextDay.setDate(nextDay.getDate() + 1);
  }
  while (!DRAW_WEEKDAYS.includes(nextDay.getDay())) {
    nextDay.setDate(nextDay.getDate() + 1);
  }
  return formatDate(nextDay);
}

/** Describe whether the estimated next draw used unverified/provisional calendar data. */
export function estimatePauseNote(scheduledDate, adjustedDate, pauseState) {
  if (!pauseState?.loaded) return '停售配置未校验';
  const provisional = (pauseState.windows || []).find((window) => (
    window.provisional
    && window.start <= adjustedDate
    && window.end >= scheduledDate
  ));
  return provisional ? '临时保护窗口' : '';
}

/** 格式化日期为 YYYY-MM-DD */
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** rAF 节流 */
export function rafThrottle(fn) {
  let scheduled = false;
  let lastArgs;
  return function (...args) {
    lastArgs = args;
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      fn.apply(this, lastArgs);
    });
  };
}
