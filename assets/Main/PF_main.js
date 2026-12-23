
var BANNER_SPEED = 3;

$(document).ready(function () {

  // MENU>UP-btn
  $(window).scroll(function () {
    if ($(document).scrollTop() > 600) {
      $('#menu_btn').fadeIn();
      $('#up_btn').fadeIn();
    } else {
      $('#menu_btn').fadeOut();
      $('#up_btn').fadeOut();
    }
  });

  //up btn
  $('#up_btn').click(function () {
    $('html, body').animate({
      scrollTop: 0
    });
  });



  //about img
  // About 섹션이 화면 아래쪽 25% 선 위로 올라오면 사진이 양옆으로 펼쳐지고,
  // 다시 그 아래로 내려가거나(위로 스크롤) 화면 밖으로 완전히 지나가면 캐릭터 뒤로 숨음
  const aboutBg = document.querySelector('.about_bg');
  if (aboutBg) {
    const aboutObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        $('#about_box1, #about_box3').toggleClass('ani', entry.isIntersecting);
      });
    }, {
      rootMargin: '0px 0px -25% 0px',
      threshold: 0
    });
    aboutObserver.observe(aboutBg);
  }


  //Hidden motion
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');

        // 배너 손글씨: 쓰기 시작할 때 속도 적용
        if (entry.target.classList.contains('nice-banner')) {
          requestAnimationFrame(function () {
            entry.target.getAnimations({ subtree: true }).forEach(function (anim) {
              anim.playbackRate = BANNER_SPEED;
            });

            // 손글씨가 다 써지면 스크롤 마우스가 나타나서 움직이기 시작
            var penAnims = entry.target.querySelector('.nice').getAnimations({ subtree: true });
            Promise.all(penAnims.map(function (anim) { return anim.finished; })).then(function () {
              $('.scroll-indicator').addClass('ready');
            });
          });
        }
      }
    });
  }, {
    threshold: 0.2
  });

  document.querySelectorAll('.hidden').forEach(el => observer.observe(el));

  // SSH 탭
  // $('#ssh_name').first().show();
  // $('.tab-content').first().show();

  // $('.tab-button').click(function () {
  //   $('.tab-button').removeClass('active');
  //   $(this).addClass('active');
  //   $('#ssh_group>div').hide();
  //   $('#ssh_group>div').eq($(this).index()).show();
  //   $('#ssh_name h2').hide();
  //   $('#ssh_name h2').eq($(this).index()).show();
  //   $('#ssh_group .tab-content').hide();
  //   $('#ssh_group .tab-content').eq($(this).index()).show();
  // });

  /* ---------- 취미: 흐르는 띠 ---------- */
  // 사진 두 줄은 서로 반대로, 글자 띠는 천천히 흐름.
  // 스크롤하면 그만큼 빨라지고, 위로 올리면 반대로 흐름. 올리거나 탭하면 그 줄이 멈춤.
  const hobbyFlow = document.querySelector('#hobby .hobby_flow');
  if (hobbyFlow) {
    const tracks = Array.from(hobbyFlow.querySelectorAll('.hobby_track'));
    const firstItems = Array.from(tracks[0].children);

    // 아래 줄은 위 줄 사진을 거꾸로 복사
    firstItems.slice().reverse().forEach(function (item) { tracks[2].appendChild(item.cloneNode(true)); });

    // 복사본은 키보드·스크린리더에서 빼기
    function quiet(el) {
      el.setAttribute('aria-hidden', 'true');
      el.querySelectorAll('button').forEach(function (b) { b.tabIndex = -1; });
      if (el.tagName === 'BUTTON') el.tabIndex = -1;
      return el;
    }
    tracks[2].querySelectorAll('button').forEach(function (b) { b.tabIndex = -1; });

    // 한 세트가 화면보다 넓어질 때까지 채운 뒤, 이어 붙일 한 세트를 더 붙임
    const rows = tracks.map(function (track, i) {
      const set = Array.from(track.children);
      while (track.scrollWidth < window.innerWidth + 200) {
        set.forEach(function (el) { track.appendChild(quiet(el.cloneNode(true))); });
      }
      Array.from(track.children).forEach(function (el) { track.appendChild(quiet(el.cloneNode(true))); });
      return { track: track, row: track.parentElement, x: 0, half: 0, mult: 1, dir: i === 1 ? -1 : (i === 0 ? -1 : 1), speed: i === 1 ? 0.35 : 0.6, hold: false };
    });

    function measure() { rows.forEach(function (r) { r.half = r.track.scrollWidth / 2; }); }
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) {
      rows.forEach(function (r) { r.row.classList.add('is-static'); });
    } else {
      // 스크롤 속도와 방향
      let lastY = window.scrollY, boost = 0, flow = 1;
      const touch = !window.matchMedia('(hover: hover)').matches;
      window.addEventListener('scroll', function () {
        let d = window.scrollY - lastY;
        lastY = window.scrollY;
        // 터치 화면은 손가락 관성 때문에 방향이 자주 뒤집혀서, 방향은 그대로 두고 살짝 빨라지기만
        if (touch) d = Math.min(Math.abs(d), 40) * 0.5;
        else if (d !== 0) flow = d > 0 ? 1 : -1;
        boost = Math.max(-14, Math.min(14, boost + d * 0.08));
      }, { passive: true });

      // 마우스를 올린 줄은 서서히 멈춤
      rows.forEach(function (r) {
        r.row.addEventListener('mouseenter', function () { r.hold = true; });
        r.row.addEventListener('mouseleave', function () { r.hold = false; });
      });

      let running = false;
      function step() {
        boost *= 0.92;
        rows.forEach(function (r) {
          r.mult += ((r.hold ? 0 : 1) - r.mult) * 0.08;
          r.x += r.dir * (r.speed * flow + boost * (r.speed / 0.6)) * r.mult;
          if (r.half) r.x = ((r.x % r.half) - r.half) % r.half;
          r.track.style.transform = 'translate3d(' + r.x + 'px,0,0)';
        });
        if (running) requestAnimationFrame(step);
      }
      new IntersectionObserver(function (entries) {
        const vis = entries[0].isIntersecting;
        if (vis && !running) { running = true; requestAnimationFrame(step); }
        if (!vis) running = false;
      }).observe(hobbyFlow);
    }

    // 터치 화면: 사진을 탭하면 그 줄이 멈추고 이름이 보임, 다시 탭하면 흐름
    hobbyFlow.addEventListener('click', function (e) {
      const item = e.target.closest('.hobby_item');
      if (!item || window.matchMedia('(hover: hover)').matches) return;
      const on = item.classList.contains('on');
      hobbyFlow.querySelectorAll('.hobby_item.on').forEach(function (el) { el.classList.remove('on'); });
      rows.forEach(function (r) { r.hold = false; });
      if (!on) {
        item.classList.add('on');
        rows.forEach(function (r) { if (r.row.contains(item)) r.hold = true; });
      }
    });
  }


  //story
  const row = document.getElementById('story-track');
  const points = document.querySelectorAll('.point');
  const cards = document.querySelectorAll('.story-card');

  function scrollToCard(index) {
    const card = cards[index];
    const wrapper = row.parentElement;

    const cardCenter = card.offsetLeft + card.offsetWidth / 2;
    const wrapperCenter = wrapper.offsetWidth / 2;
    const offset = cardCenter - wrapperCenter;

    const maxScroll = row.scrollWidth - wrapper.offsetWidth;
    const limitedOffset = Math.max(0, Math.min(offset, maxScroll));

    row.style.transform = `translateX(-${limitedOffset}px)`;

    cards.forEach((c, i) => c.classList.toggle('active', i === index));
    points.forEach(p => p.classList.remove('active'));
    points[index].classList.add('active');
  }

  points.forEach(point => {
    point.addEventListener('click', () => {
      const index = parseInt(point.dataset.index);
      scrollToCard(index);
    });
  });

  window.addEventListener('load', () => scrollToCard(0));
  window.addEventListener('resize', () => {
    const active = document.querySelector('.story-card.active');
    const index = Array.from(cards).indexOf(active);
    scrollToCard(index);
  });


  // --- 슬라이드 ---
  const wrapper = row.parentElement;
  let startX = null;                          // 스와이프 시작 X
  const THRESHOLD = 50;                       // 넘김 임계값(px)

  const getIndex = () => Array.from(cards).findIndex(c => c.classList.contains('active'));

  // pointerdown: 시작 위치 저장
  wrapper.addEventListener('pointerdown', e => { startX = e.clientX; });

  // pointerup/cancel/leave: 이동량으로 이전/다음 판단
  const endSwipe = e => {
    if (startX == null) return;
    const dx = e.clientX - startX;
    let i = getIndex();
    if (dx < -THRESHOLD && i < cards.length - 1) i++;
    else if (dx > THRESHOLD && i > 0) i--;
    scrollToCard(i);
    startX = null;
  };
  wrapper.addEventListener('pointerup', endSwipe);
  wrapper.addEventListener('pointercancel', endSwipe);
  wrapper.addEventListener('pointerleave', endSwipe);

  cards.forEach((card, index) => {
    card.addEventListener('click', () => {
      scrollToCard(index);
    });
  });



  // let isDown = false;
  // let startX, scrollLeft;
  // const $wrapper = $('.story-wrapper');

  // $wrapper.on('mousedown touchstart', function (e) {
  //   isDown = true;
  //   startX = e.pageX || e.originalEvent.touches[0].pageX;
  //   scrollLeft = $(this).scrollLeft();
  // });

  // $wrapper.on('mouseup touchend', function () {
  //   isDown = false;
  // });

  // $wrapper.on('mousemove touchmove', function (e) {
  //   if (!isDown) return;
  //   e.preventDefault();
  //   const x = e.pageX || e.originalEvent.touches[0].pageX;
  //   const walk = (x - startX) * 1.5;
  //   $(this).scrollLeft(scrollLeft - walk);
  // });









});








