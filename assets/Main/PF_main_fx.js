/* =========================================================
   메인 페이지 인터랙션 (입체감 · 사용자 반응)
   - 첫 화면 스티커: 마우스를 피해 밀려나고, 끌어서 옮길 수 있음
   - Design by Heart: 마우스·스크롤에 따라 사진이 서로 다른 깊이로 움직임, 코드 문구 타자 효과
   - About: 스크롤하면 문단 글자가 차례로 채워짐
   - Skills: 마우스 방향으로 카드가 기울고 빛이 따라옴
   - STRENGth: 블롭마다 숨 쉬는 타이밍을 다르게
   - 프로필: 숫자 카운터, 이전 경력 접기
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  // 마우스 위치 (화면 가운데가 0, 양 끝이 -1 ~ 1)
  let mx = 0, my = 0, cx = -999, cy = -999;
  document.addEventListener('mousemove', function (e) {
    mx = e.clientX / window.innerWidth * 2 - 1;
    my = e.clientY / window.innerHeight * 2 - 1;
    cx = e.clientX;
    cy = e.clientY;
  });


  /* ---------- 첫 화면 스티커 ---------- */
  const banner = document.getElementById('banner');
  const stickers = [];
  if (banner) {
    const T = 'images/main/skill&tool/';
    const S = 'images/main/story/';
    // [가로 %, 세로 %, 크기 px, 이미지, 캐릭터 여부]
    const pcSpots = [
      [6, 10, 62, T + 'icon_ps.png'],
      [12, 76, 54, T + 'icon_pg.png'],
      [4, 78, 92, S + 'c-1.png', true],
      [20, 30, 48, T + 'icon_html.png'],
      [74, 4, 50, T + 'icon_css.png'],
      [88, 12, 60, T + 'icon_ai.png'],
      [82, 60, 56, T + 'icon_VSC.png'],
      [92, 80, 96, S + 'c-5.png', true],
      [26, 92, 46, T + 'icon_js.png'],
      [72, 90, 50, T + 'icon_claude.png'],
      [34, 4, 80, S + 'c-3.png', true]
    ];
    // 모바일: 메뉴 아래 빈 줄과 글씨 아래 양옆에만 (글씨·스크롤 안내는 가리지 않게)
    const mSpots = [
      [6, 24, 44, T + 'icon_ps.png'],
      [32, 27, 36, T + 'icon_html.png'],
      [60, 25, 36, T + 'icon_css.png'],
      [84, 23, 44, T + 'icon_ai.png'],
      [6, 70, 42, T + 'icon_pg.png'],
      [26, 80, 38, T + 'icon_VSC.png'],
      [68, 79, 38, T + 'icon_claude.png'],
      [84, 72, 60, S + 'c-5.png', true]
    ];
    const spots = window.innerWidth <= 480 ? mSpots : pcSpots;

    const box = document.createElement('div');
    box.className = 'hero_stickers';
    spots.forEach(function (s, i) {
      const el = document.createElement('div');
      el.className = 'hero_sticker' + (s[4] ? ' char' : '');
      el.style.left = 'min(' + s[0] + '%, calc(100% - ' + s[2] + 'px))';
      el.style.top = s[1] + '%';
      el.style.setProperty('--s', s[2] + 'px');
      el.style.setProperty('--d', (-i * 0.7) + 's');
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<div class="hero_sticker_in"><img src="' + s[3] + '" alt=""></div>';
      box.appendChild(el);
      stickers.push({ el: el, inner: el.firstChild, ox: 0, oy: 0 });
    });
    const tip = document.createElement('p');
    tip.className = 'hero_tip';
    tip.textContent = fine.matches ? '스티커를 끌어서 옮겨 보세요' : '스티커를 톡 눌러 보세요';
    box.appendChild(tip);
    banner.appendChild(box);

    // 하나씩 톡톡 나타남
    stickers.forEach(function (s, i) {
      setTimeout(function () { s.el.classList.add('on'); }, calm ? 0 : 500 + i * 110);
    });
    setTimeout(function () { box.classList.add('ready'); }, calm ? 0 : 1800);

    // 터치 화면: 끌면 스크롤이 막히니, 누르면 통 튀어 오르게
    box.addEventListener('click', function (e) {
      const el = e.target.closest('.hero_sticker');
      if (!el || fine.matches) return;
      el.classList.remove('boing');
      void el.offsetWidth;
      el.classList.add('boing');
      box.classList.remove('ready');
    });
    box.addEventListener('animationend', function (e) {
      const el = e.target.closest('.hero_sticker');
      if (el && e.animationName === 'heroBoing') el.classList.remove('boing');
    });

    // 마우스로 끌어서 옮기기
    let drag = null, dx = 0, dy = 0;
    box.addEventListener('pointerdown', function (e) {
      const el = e.target.closest('.hero_sticker');
      if (!el || !fine.matches) return;
      drag = el;
      const r = el.getBoundingClientRect();
      dx = e.clientX - r.left;
      dy = e.clientY - r.top;
      el.setPointerCapture(e.pointerId);
      el.classList.add('drag');
      box.classList.remove('ready');
      tip.remove();
    });
    box.addEventListener('pointermove', function (e) {
      if (!drag) return;
      const b = box.getBoundingClientRect();
      drag.style.left = clamp(e.clientX - b.left - dx, -10, b.width - drag.offsetWidth + 10) + 'px';
      drag.style.top = clamp(e.clientY - b.top - dy, -10, b.height - drag.offsetHeight + 10) + 'px';
    });
    const drop = function () {
      if (!drag) return;
      drag.classList.remove('drag');
      drag = null;
    };
    box.addEventListener('pointerup', drop);
    box.addEventListener('pointercancel', drop);
  }


  /* ---------- Design by Heart ---------- */
  const aboutBg = document.querySelector('.about_bg');
  const layers = [
    { el: document.querySelector('#about_box1 img'), depth: 14, tilt: 6, sy: 30 },
    { el: document.querySelector('#about_box2 img'), depth: 30, tilt: 10, sy: -20 },
    { el: document.querySelector('#about_box3 img'), depth: 18, tilt: 6, sy: 45 }
  ].filter(function (l) { return l.el; });
  const lx = layers.map(function () { return { x: 0, y: 0 }; });

  // 코드 문구 타자 효과
  const code = document.querySelector('.about_bg h4 span');
  if (code) {
    code.classList.add('code_type');
    const full = code.innerHTML;
    if (!calm) {
      code.style.display = 'inline-block';
      code.style.minHeight = code.offsetHeight + 'px';
      code.style.display = '';
      const parts = full.split(/(<br>)/);
      code.innerHTML = '';
      const caret = '<i class="code_caret"></i>';
      new IntersectionObserver(function (entries, io) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        let p = 0, c = 0, out = '';
        (function type() {
          if (p >= parts.length) { code.innerHTML = out + caret; return; }
          if (parts[p] === '<br>') { out += '<br>'; p++; c = 0; }
          else if (c < parts[p].length) { out += parts[p][c]; c++; }
          else { p++; c = 0; }
          code.innerHTML = out + caret;
          setTimeout(type, parts[p] === '<br>' ? 260 : 32);
        })();
      }, { threshold: 0.6 }).observe(code);
    }
  }


  /* ---------- About: 글자 채우기 ---------- */
  const para = document.querySelector('#about_txt dd:last-of-type');
  let words = [];
  if (para && !calm) {
    para.innerHTML = para.textContent.trim().split(/\s+/).map(function (w) {
      return '<span class="fill_word">' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>';
    }).join(' ');
    words = Array.from(para.querySelectorAll('.fill_word'));
  }
  const aboutImg = document.querySelector('#about_img img');


  /* ---------- 한 번에 그리는 루프 ---------- */
  function frame() {
    const vh = window.innerHeight;

    // 첫 화면 스티커: 마우스 가까이 오면 밀려남
    const sy = window.scrollY;
    stickers.forEach(function (s, i) {
      let tx = 0, ty = 0;
      // 터치 화면: 스크롤하면 스티커마다 다른 속도로 떠올라 깊이감
      if (!fine.matches && sy < vh * 1.5) ty = -sy * (0.12 + (i % 3) * 0.1);
      if (fine.matches && !s.el.classList.contains('drag')) {
        const r = s.el.getBoundingClientRect();
        const ex = r.left + r.width / 2 - cx, ey = r.top + r.height / 2 - cy;
        const d = Math.hypot(ex, ey), R = 170;
        if (d < R && d > 0) {
          const f = (1 - d / R) * 60;
          tx = ex / d * f;
          ty = ey / d * f;
        }
        tx += -mx * 10;
        ty += -my * 8;
      }
      s.ox += (tx - s.ox) * 0.12;
      s.oy += (ty - s.oy) * 0.12;
      s.inner.style.transform = 'translate3d(' + s.ox.toFixed(1) + 'px,' + s.oy.toFixed(1) + 'px,0)';
    });

    // Design by Heart: 깊이가 다른 세 장
    if (aboutBg && layers.length) {
      const r = aboutBg.getBoundingClientRect();
      const sp = clamp((vh - r.top) / (vh + r.height), 0, 1) - 0.5; // 화면 지나가는 정도
      layers.forEach(function (l, i) {
        const tx = fine.matches ? mx * l.depth : 0;
        const ty = (fine.matches ? my * l.depth * 0.6 : 0) + sp * l.sy * (fine.matches ? 1 : 1.4);
        lx[i].x += (tx - lx[i].x) * 0.08;
        lx[i].y += (ty - lx[i].y) * 0.08;
        l.el.style.setProperty('--px', lx[i].x.toFixed(1) + 'px');
        l.el.style.setProperty('--py', lx[i].y.toFixed(1) + 'px');
        const ry = fine.matches ? mx * l.tilt : sp * l.tilt * 1.6;
        const rx = fine.matches ? -my * l.tilt : 0;
        l.el.style.setProperty('--ry', ry.toFixed(2) + 'deg');
        l.el.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      });
    }

    // About 사진 살짝 시차
    if (aboutImg) {
      const r = aboutImg.getBoundingClientRect();
      const p = clamp((vh - r.top) / (vh + r.height), 0, 1) - 0.5;
      aboutImg.style.setProperty('--ay', (-p * 50).toFixed(1) + 'px');
    }

    // About 문단 글자 채우기: 문단이 화면 아래 85% → 45% 지나는 동안
    if (words.length) {
      const r = para.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.4), 0, 1);
      const n = Math.round(p * words.length);
      words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    }

    requestAnimationFrame(frame);
  }
  if (!calm) requestAnimationFrame(frame);


  /* ---------- Skills: 기우는 카드 ---------- */
  const cards = Array.from(document.querySelectorAll('#skill_group .card'));
  cards.forEach(function (card) {
    const glare = document.createElement('span');
    glare.className = 'card_glare';
    card.appendChild(glare);
    if (calm) return;
    card.addEventListener('mousemove', function (e) {
      if (!fine.matches) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.classList.add('tilting');
      card.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 16).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 18).toFixed(2) + 'deg)';
      card.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    });
    card.addEventListener('mouseleave', function () {
      card.classList.remove('tilting');
      card.style.transform = '';
    });
  });
  // 터치 화면: 카드가 보이면 기기 이미지가 튀어나옴
  if (!fine.matches && !calm) {
    const pop = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('pop'); pop.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    cards.forEach(function (c) { pop.observe(c); });
  }


  /* ---------- My STORy: 여정 ---------- */
  const journey = document.getElementById('journey');
  if (journey) {
    const map = journey.querySelector('.journey_map');
    const svg = map.querySelector('svg');
    const bgPath = svg.querySelector('.bg'), fgPath = svg.querySelector('.fg');
    const stops = Array.from(journey.querySelectorAll('.journey_stop'));
    const jCards = Array.from(journey.querySelectorAll('.journey_card'));
    const rider = journey.querySelector('.journey_rider');
    const riderImg = rider.querySelector('img');
    const hint = journey.querySelector('.journey_hint');
    const N = jCards.length;
    let len = 0, cur = 0, ticking = false;

    // 점 다섯 개를 잇는 물결 선을 화면 크기에 맞춰 그림
    const build = function () {
      const w = map.clientWidth, h = map.clientHeight;
      const pad = Math.min(50, w * 0.07), dx = (w - pad * 2) / (N - 1);
      const P = jCards.map(function (_, i) { return [pad + dx * i, h * (i % 2 ? 0.8 : 0.45)]; });
      let d = 'M' + P[0][0] + ' ' + P[0][1];
      for (let i = 1; i < N; i++) {
        const a = P[i - 1], b = P[i], m = (a[0] + b[0]) / 2;
        d += ' C' + m + ' ' + a[1] + ' ' + m + ' ' + b[1] + ' ' + b[0] + ' ' + b[1];
      }
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      bgPath.setAttribute('d', d);
      fgPath.setAttribute('d', d);
      len = fgPath.getTotalLength();
      fgPath.style.strokeDasharray = len;
      P.forEach(function (p, i) { stops[i].style.left = p[0] + 'px'; stops[i].style.top = p[1] + 'px'; });
      update();
    };

    const show = function (i) {
      if (i === cur) return;
      cur = i;
      riderImg.src = 'images/main/story/c-' + (i + 1) + '.png';
      rider.classList.remove('swap');
      void rider.offsetWidth;
      rider.classList.add('swap');
      jCards.forEach(function (c, k) { c.classList.toggle('on', k === i); });
      stops.forEach(function (s, k) { s.classList.toggle('on', k <= i); s.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    };

    // 섹션을 지나가는 정도(0~1)
    const progress = function () {
      const r = journey.getBoundingClientRect();
      const total = journey.offsetHeight - window.innerHeight;
      return total > 0 ? clamp(-r.top / total, 0, 1) : 0;
    };

    const update = function () {
      ticking = false;
      if (!len) return;
      const p = progress();
      fgPath.style.strokeDashoffset = len * (1 - p);
      const pt = fgPath.getPointAtLength(len * p);
      rider.style.transform = 'translate(' + pt.x.toFixed(1) + 'px,' + pt.y.toFixed(1) + 'px)';
      show(Math.round(p * (N - 1)));
      hint.style.opacity = p > 0.03 ? 0 : 1;
    };

    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', build);
    window.addEventListener('load', build);
    if (window.ResizeObserver) new ResizeObserver(build).observe(map);

    // 점을 누르면 그 이야기 위치로 스크롤
    stops.forEach(function (s, i) {
      s.addEventListener('click', function () {
        const total = journey.offsetHeight - window.innerHeight;
        const top = journey.getBoundingClientRect().top + window.scrollY + total * i / (N - 1);
        window.scrollTo({ top: top, behavior: calm ? 'auto' : 'smooth' });
      });
    });

    stops[0].classList.add('on');
    stops[0].setAttribute('aria-current', 'step');
    build();
  }


  /* ---------- STRENGth: 숨 쉬는 타이밍 ---------- */
  document.querySelectorAll('#card-grid li.flip-card').forEach(function (li, i) {
    li.style.setProperty('--d', (-i * 0.6) + 's');
  });


  /* ---------- 프로필: 카운터 + 경력 접기 ---------- */
  const title = document.getElementById('p-title');
  const expSec = Array.from(document.querySelectorAll('#profile_inner .profile')).find(function (s) {
    return /EXPERIENCE/.test(s.querySelector('h3') ? s.querySelector('h3').textContent : '');
  });
  const toolCount = document.querySelectorAll('#dock .dock-icon').length;
  const firstYear = 2019;
  if (title) {
    const stats = document.createElement('ul');
    stats.className = 'profile_stats';
    stats.innerHTML =
      '<li><b data-to="' + (new Date().getFullYear() - firstYear) + '" data-plus="+">0</b>년 디자인 경력</li>' +
      '<li><b data-to="' + cards.length + '">0</b>개 작업 분야</li>' +
      '<li><b data-to="' + toolCount + '">0</b>개 다루는 툴</li>';
    title.after(stats);
    const nums = Array.from(stats.querySelectorAll('b'));
    const show = function () {
      nums.forEach(function (b) {
        const to = +b.dataset.to, plus = b.dataset.plus || '';
        if (calm) { b.textContent = to + plus; return; }
        const t0 = performance.now();
        (function up(t) {
          const k = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - k, 3);
          b.textContent = Math.round(to * e) + (k === 1 ? plus : '');
          if (k < 1) requestAnimationFrame(up);
        })(t0);
      });
    };
    new IntersectionObserver(function (entries, io) {
      if (entries[0].isIntersecting) { io.disconnect(); show(); }
    }, { threshold: 0.6 }).observe(stats);
  }

  if (expSec) {
    const items = Array.from(expSec.querySelectorAll('li'));
    const keep = 4;
    if (items.length > keep) {
      const old = items.slice(0, items.length - keep);
      old.forEach(function (li) { li.classList.add('exp_old'); });
      const more = document.createElement('div');
      more.className = 'exp_more';
      more.innerHTML = '<button type="button" aria-expanded="false">이전 경력 ' + old.length + '개 더 보기</button><a href="PF_experience.html">경력 페이지로 →</a>';
      expSec.appendChild(more);
      const btn = more.querySelector('button');
      btn.addEventListener('click', function () {
        const open = expSec.classList.toggle('exp_open');
        btn.setAttribute('aria-expanded', open);
        btn.textContent = open ? '접기' : '이전 경력 ' + old.length + '개 더 보기';
      });
    }
  }
});
