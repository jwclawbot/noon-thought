// 빛의 시간차 슬라이더 (app 블록 v1). 그림자 DOM 안에만 그리며 바깥 서버를 부르지 않는다.
(() => {
  const host = document.querySelector('.nt-app[data-app="light-time"][data-scene="star-of-bethlehem"]');
  if (!host || host.shadowRoot) return;

  const STOPS = [
    {
      name: '프록시마 센타우리',
      dist: '약 4.2광년',
      depart: '약 4년 전 (2022년 무렵)',
      arrive: '오늘 밤 (2026년)',
      earth: '태양계에서 가장 가까운 별조차 지금 막 켠 전등이 아니라, 몇 해 전 출발한 소식이다.',
      thought: '우리가 “지금”이라 부르는 밤하늘에도 이미 시간차가 깔려 있다.',
      pct: 12,
    },
    {
      name: '북극성 폴라리스',
      dist: '약 430광년',
      depart: '1600년 무렵',
      arrive: '오늘 밤 (2026년)',
      earth: '요하네스 케플러가 프라하에서 밤하늘을 기록하고 조선 선조가 객성을 적던 바로 그 무렵.',
      thought: '오늘 내가 보는 북극성 빛은 케플러가 하늘을 올려다보던 시절에 출발해 지금 막 도착했다.',
      pct: 34,
    },
    {
      name: '소설 《별》의 초신성',
      dist: '약 3,000광년',
      depart: '기원전 3000년 무렵',
      arrive: '기원전 1세기 (베들레헴의 밤)',
      earth: '지구에서 초기 문명이 막 문자를 새기던 시절에 일어난 폭발이, 3,000년을 날아 베들레헴의 밤하늘에 닿았다는 클라크의 상상.',
      thought: '어느 세계의 마지막 밤이 수천 년 뒤 다른 세계의 가장 밝은 탄생의 밤이 될 수 있다.',
      pct: 58,
    },
    {
      name: '케플러 초신성 (SN 1604)',
      dist: '약 20,000광년',
      depart: '기원전 1만 8천 년 무렵 (마지막 빙하기)',
      arrive: '1604년 가을 (프라하·한양)',
      earth: '인류가 동굴 벽화를 남기던 시절 이미 폭발이 끝났지만, 그 빛은 2만 년을 건너 1604년 가을에 도착했다.',
      thought: '별의 폭발과 인간의 목격 사이에는 2만 년이라는 침묵의 우편 배달이 있었다.',
      pct: 80,
    },
    {
      name: '안드로메다 은하',
      dist: '약 250만 광년',
      depart: '약 250만 년 전 (초기 인류 석기 시절)',
      arrive: '오늘 밤 (2026년)',
      earth: '맨눈으로 볼 수 있는 가장 먼 천체. 오늘 밤하늘의 흐릿한 한 점에 250만 년 전 은하 전체의 빛이 모인다.',
      thought: '우주를 바라본다는 건 공간이 아니라 시간을 거슬러 읽는 일에 가깝다.',
      pct: 100,
    },
  ];

  const root = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = `
    :host { display: block; width: 100%; height: 100%; font-family: var(--serif, -apple-system, "Apple SD Gothic Neo", sans-serif); color: #f4efe6; }
    * { box-sizing: border-box; }
    .card {
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 12px;
      background: linear-gradient(155deg, #0d192b 0%, #162842 65%, #1d3352 100%);
      border: 1px solid rgba(240, 201, 117, 0.35);
      border-radius: 16px;
      padding: 24px 22px 20px;
      overflow: hidden;
    }
    .top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap; flex-shrink: 0; }
    .kicker { font-size: 11.5px; letter-spacing: 0.12em; font-weight: 800; color: #f0c975; text-transform: uppercase; }
    .step-ind { font-size: 12.5px; color: #b8c7dc; font-variant-numeric: tabular-nums; }
    .beam-wrap { margin: 4px 0 0; flex-shrink: 0; }
    .beam-bar {
      position: relative; height: 9px; border-radius: 999px;
      background: rgba(255, 255, 255, 0.12); overflow: hidden;
    }
    .beam-fill {
      height: 100%; border-radius: 999px;
      background: linear-gradient(90deg, #69c5d1 0%, #f0c975 100%);
      transition: width 0.25s ease;
    }
    .slider-row { margin-top: 8px; }
    input[type="range"] {
      width: 100%; accent-color: #f0c975; cursor: pointer; height: 24px; margin: 0;
    }
    .chips { display: flex; flex-wrap: wrap; gap: 7px; flex-shrink: 0; }
    .chip {
      border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.06);
      color: #d8e1ee; border-radius: 999px; padding: 6px 11px; font-size: 12.5px; font-weight: 700;
      cursor: pointer; line-height: 1.2;
    }
    .chip[aria-pressed="true"] {
      background: #f0c975; color: #162030; border-color: #f0c975;
    }
    .info {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      gap: 12px;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12);
      border-radius: 14px; padding: 20px 18px;
      overflow-y: auto;
    }
    .star-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; flex-wrap: wrap; }
    .star-name { font-size: 21px; font-weight: 800; color: #ffffff; margin: 0; line-height: 1.3; }
    .star-dist { font-size: 13.5px; font-weight: 700; color: #9be4ed; }
    .grid { display: grid; grid-template-columns: 1fr; gap: 12px; }
    .row { font-size: 14.5px; line-height: 1.62; color: #e2e8f0; word-break: keep-all; }
    .lbl {
      display: inline-block; font-size: 11.5px; font-weight: 800; color: #f7da94;
      background: rgba(240,201,117,0.16); padding: 2px 8px; border-radius: 6px; margin-right: 7px;
    }
    .lbl.arrive { color: #9be4ed; background: rgba(155, 228, 237, 0.16); }
    .thought {
      padding-top: 12px; border-top: 1px dashed rgba(255,255,255,0.16);
      font-size: 14.5px; color: #f7ebd2; font-weight: 600; line-height: 1.58; word-break: keep-all;
    }
    .foot {
      display: flex; justify-content: space-between; align-items: center; gap: 8px;
      flex-wrap: wrap; flex-shrink: 0;
    }
    .btn {
      border: 1px solid rgba(240,201,117,0.65); background: #f0c975; color: #162030;
      border-radius: 999px; padding: 9px 18px; font-size: 14px; font-weight: 800; cursor: pointer;
    }
    .btn.ghost {
      background: transparent; color: #d5dfec; border-color: rgba(255,255,255,0.22);
      font-weight: 600; padding: 8px 14px; font-size: 13px;
    }
    .btn:focus-visible, .chip:focus-visible { outline: 2px solid #9be4ed; outline-offset: 2px; }
    @media (max-width: 420px), (max-height: 580px) {
      .card { padding: 12px 12px 10px; gap: 7px; }
      .chip { padding: 4px 9px; font-size: 11.5px; }
      .info { padding: 11px 12px; gap: 6px; }
      .star-name { font-size: 16.5px; }
      .star-dist { font-size: 12px; }
      .grid { gap: 5px; }
      .row, .thought { font-size: 12.5px; line-height: 1.44; }
      .thought { padding-top: 7px; }
      .btn { padding: 7px 14px; font-size: 13px; }
      .btn.ghost { padding: 6px 11px; font-size: 12px; }
    }
  `;

  const wrap = document.createElement('div');
  wrap.className = 'card';
  wrap.innerHTML = `
    <div class="top">
      <span class="kicker">LIGHT-TIME SLIDER · 빛의 시간차</span>
      <span class="step-ind" id="ind">1 / 5</span>
    </div>
    <div class="beam-wrap">
      <div class="beam-bar"><div class="beam-fill" id="fill"></div></div>
      <div class="slider-row"><input id="rng" type="range" min="0" max="4" step="1" value="0" aria-label="별까지 거리 단계" /></div>
    </div>
    <div class="chips" id="chips"></div>
    <div class="info">
      <div class="star-head">
        <h3 class="star-name" id="name"></h3>
        <span class="star-dist" id="dist"></span>
      </div>
      <div class="grid">
        <div class="row"><span class="lbl">빛의 출발</span><span id="depart"></span></div>
        <div class="row"><span class="lbl arrive">지구 도착</span><span id="arrive"></span></div>
        <div class="row"><span class="lbl">그때 지구</span><span id="earth"></span></div>
      </div>
      <div class="thought" id="thought"></div>
    </div>
    <div class="foot">
      <button type="button" class="btn ghost" id="prev">← 이전</button>
      <button type="button" class="btn" id="next">다음 별빛 →</button>
    </div>
  `;

  root.append(style, wrap);

  const ind = root.getElementById('ind');
  const fill = root.getElementById('fill');
  const rng = root.getElementById('rng');
  const chipsEl = root.getElementById('chips');
  const nameEl = root.getElementById('name');
  const distEl = root.getElementById('dist');
  const departEl = root.getElementById('depart');
  const arriveEl = root.getElementById('arrive');
  const earthEl = root.getElementById('earth');
  const thoughtEl = root.getElementById('thought');
  const prevBtn = root.getElementById('prev');
  const nextBtn = root.getElementById('next');

  let idx = 0;

  STOPS.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = s.dist;
    b.addEventListener('click', () => render(i));
    chipsEl.appendChild(b);
  });

  function render(n) {
    idx = Math.max(0, Math.min(STOPS.length - 1, n));
    const s = STOPS[idx];
    ind.textContent = `${idx + 1} / ${STOPS.length}`;
    fill.style.width = `${s.pct}%`;
    rng.value = String(idx);
    Array.from(chipsEl.children).forEach((c, i) => c.setAttribute('aria-pressed', String(i === idx)));
    nameEl.textContent = s.name;
    distEl.textContent = s.dist;
    departEl.textContent = s.depart;
    arriveEl.textContent = s.arrive;
    earthEl.textContent = s.earth;
    thoughtEl.textContent = `“${s.thought}”`;
    prevBtn.disabled = idx === 0;
    prevBtn.style.opacity = idx === 0 ? '0.4' : '1';
    nextBtn.textContent = idx === STOPS.length - 1 ? '마무리 읽기 ↓' : '다음 별빛 →';
  }

  rng.addEventListener('input', () => render(Number(rng.value)));
  prevBtn.addEventListener('click', () => render(idx - 1));
  nextBtn.addEventListener('click', () => {
    if (idx < STOPS.length - 1) {
      render(idx + 1);
    } else {
      const targetSel = host.getAttribute('data-next');
      const target = targetSel ? document.querySelector(targetSel) : null;
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    }
  });

  render(0);
})();
