// 구간 비교(ch2-perf3, 관리자팀 12/24): 판 시작 6초 뒤 첫 90초(A)와 90초~4분(B)을 따로.
//   node scripts/perf/windows.mjs a.json [b.json ...]
// cpu = 메인 스레드가 실제로 쓴 CPU 시간(run-perf --ticks, threadTicks TaskDuration)을 그 구간 프레임 수로 나눈 ms/프레임.
import fs from 'node:fs';
const WIN = [['A 6~96초', 6_000, 96_000], ['B 96~240초', 96_000, 240_000], ['C 240초~끝', 240_000, Infinity]];
const at = (ticks, t, k) => {
  // t에 가장 가까운 앞뒤 기록을 이어 붙여 값 추정
  let a = null, b = null;
  for (const x of ticks) { if (x.pt <= t) a = x; else { b = x; break; } }
  if (!a || !b) return (a ?? b)?.[k] ?? null;
  return a[k] + ((b[k] - a[k]) * (t - a.pt)) / (b.pt - a.pt);
};
for (const file of process.argv.slice(2)) {
  const r = JSON.parse(fs.readFileSync(file, 'utf8'));
  const f = r.frames, fa = r.frameAt, ticks = r.ticks ?? [];
  const starts = r.marks.filter((m) => m.ev.startsWith('start:'));
  const ends = r.marks.filter((m) => m.ev.startsWith('end:'));
  starts.forEach((s, si) => {
    const end = ends[si] ?? { t: fa.at(-1), ev: 'end:?' };
    const rows = [];
    for (const [name, a, b] of WIN) {
      const t0 = s.t + a, t1 = Math.min(s.t + b, end.t);
      if (t1 - t0 < 10_000) { rows.push({ name, note: '구간 없음(판이 먼저 끝남)' }); continue; }
      const xs = [];
      for (let i = 0; i < f.length; i++) if (fa[i] > t0 && fa[i] <= t1) xs.push(f[i]);
      const sec = (t1 - t0) / 1000;
      const task0 = at(ticks, t0, 'task'), task1 = at(ticks, t1, 'task');
      const sc0 = at(ticks, t0, 'script'), sc1 = at(ticks, t1, 'script');
      rows.push({
        name,
        sec: +sec.toFixed(0),
        fps: +(xs.length / sec).toFixed(1),
        over33: +((100 * xs.filter((x) => x > 33.4).length) / xs.length).toFixed(1),
        long100: xs.filter((x) => x > 100).length,
        long100PerMin: +((xs.filter((x) => x > 100).length / sec) * 60).toFixed(1),
        cpuMsPerFrame: task0 != null && task1 != null ? +(((task1 - task0) * 1000) / xs.length).toFixed(2) : null,
        scriptMsPerFrame: sc0 != null && sc1 != null ? +(((sc1 - sc0) * 1000) / xs.length).toFixed(2) : null,
      });
    }
    // 카드 창을 여는 프레임(perf.ts 'card' 표시 앞뒤 50ms 안의 가장 긴 프레임), 6초~끝
    const card = [];
    for (const m of r.marks) {
      if (m.ev !== 'card' || m.t < s.t + 6_000 || m.t > end.t) continue;
      let mx = 0;
      for (let i = 0; i < f.length; i++) if (fa[i] >= m.t - 50 && fa[i] <= m.t + 50) mx = Math.max(mx, f[i]);
      card.push(Math.round(mx));
    }
    const srt = [...card].sort((a, b) => a - b);
    const cards = card.length ? { n: card.length, max: srt.at(-1), median: srt[Math.floor((srt.length - 1) / 2)] } : null;
    console.log(JSON.stringify({ file, run: s.ev, end: end.ev, endSec: +((end.t - s.t) / 1000).toFixed(0), rows, cards }, null, 1));
  });
}
