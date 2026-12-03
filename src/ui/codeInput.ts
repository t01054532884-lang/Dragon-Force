import { tr } from '../i18n';

/**
 * 글자 입력 창(추천 코드용, 2026-12-03). Phaser에는 글자 입력칸이 없어서 화면 위에 HTML 입력 창을 잠깐 띄운다.
 * window.prompt는 토스·iOS 웹뷰에서 막히거나 모양이 제각각이라 쓰지 않는다.
 * submit이 안내 문구를 돌려주면 창에 그 글자를 보여 주고(실패), null이면 닫는다(성공·취소).
 */
export function openCodeInput(opts: { title: string; placeholder: string; submit: (value: string) => Promise<string | null> }): void {
  if (document.getElementById('df-code-input')) return;
  const wrap = document.createElement('div');
  wrap.id = 'df-code-input';
  wrap.style.cssText =
    'position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:rgba(16,19,31,.72);font-family:sans-serif;';
  const box = document.createElement('div');
  box.style.cssText =
    'width:min(84vw,420px);background:#221d36;border:2px solid #c9a24a;border-radius:18px;padding:22px 20px 18px;box-sizing:border-box;color:#f1ecff;text-align:center;';
  const title = document.createElement('div');
  title.textContent = tr(opts.title);
  title.style.cssText = 'font-size:20px;font-weight:700;color:#ffd34d;margin-bottom:14px;';
  const input = document.createElement('input');
  input.type = 'text';
  input.maxLength = 24;
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.setAttribute('autocapitalize', 'characters');
  input.placeholder = tr(opts.placeholder);
  input.style.cssText =
    'width:100%;box-sizing:border-box;font-size:20px;padding:12px;border-radius:10px;border:1px solid #6b5fa8;background:#151225;color:#fff;text-align:center;letter-spacing:2px;text-transform:uppercase;outline:none;';
  const msg = document.createElement('div');
  msg.style.cssText = 'min-height:20px;font-size:14px;color:#ff8a8a;margin:10px 0 6px;';
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:10px;margin-top:6px;';
  const btn = (label: string, bg: string) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = tr(label);
    b.style.cssText = `flex:1;font-size:18px;font-weight:700;padding:12px 0;border:none;border-radius:12px;color:#fff;background:${bg};`;
    return b;
  };
  const cancel = btn('취소', '#4a4566');
  const ok = btn('받기', '#2aa889');
  row.append(cancel, ok);
  box.append(title, input, msg, row);
  wrap.append(box);
  document.body.append(wrap);
  setTimeout(() => input.focus(), 50);

  const close = () => wrap.remove();
  let busy = false;
  const go = async () => {
    if (busy) return;
    busy = true;
    ok.disabled = true;
    msg.style.color = '#c8c0e6';
    msg.textContent = tr('확인하는 중…');
    try {
      const err = await opts.submit(input.value);
      if (err === null) return close();
      msg.style.color = '#ff8a8a';
      msg.textContent = tr(err);
    } finally {
      busy = false;
      ok.disabled = false;
    }
  };
  ok.addEventListener('click', () => void go());
  cancel.addEventListener('click', close);
  wrap.addEventListener('click', (e) => e.target === wrap && close());
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') void go();
    if (e.key === 'Escape') close();
  });
}
