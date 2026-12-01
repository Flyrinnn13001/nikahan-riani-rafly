/**
 * KATSUDOTO JOGLO KAYON — Digital Wedding Invitation Interactive Controller
 * Couple: Siti Riani & Muhamad Rafly Kristiadi
 * Date  : Minggu, 22 Agustus 2027, 08.00 WIB
 */

(function () {
  'use strict';

  /* =========================================================================
     CONFIGURATION (Optional Video Footage & Live Streaming Links)
     - Section 7 ("Our Footage") only renders if footageVideoUrl is non-empty.
     - Section 8 ("Live Streaming") only renders if liveStreamingUrl is non-empty.
     ========================================================================= */
  const WEDDING_CONFIG = {
    coupleTitle: 'The Wedding of Riani & Rafly',
    weddingDateISO: '2027-08-22T08:00:00+07:00', // Minggu, 22 Agustus 2027 08.00 WIB
    calendarStartUTC: '20270822T010000Z',        // 08:00 WIB in UTC
    calendarEndUTC: '20270822T080000Z',          // 15:00 WIB in UTC
    venueName: 'Kediaman Mempelai Wanita',
    venueAddress: 'Kediaman Mempelai Wanita, Dusun 2 RT 001 RW 005, Desa Karangtengah, Kec. Karangsembung, Kab. Cirebon',
    mapsUrl: 'https://maps.app.goo.gl/cxEMKvLJK7U7qGkp8',
    footageVideoUrl: '',     // Isi path MP4 / URL YouTube jika ada video pasangan
    liveStreamingUrl: ''     // Isi URL Live Streaming (IG/YouTube/Zoom) jika ada tautannya
  };

  const GALLERY_PHOTOS = [
    { src: 'assets/photos/couple-batik.jpg', alt: 'Riani & Rafly — Momen Lamaran' },
    { src: 'assets/photos/couple-garden-full.jpg', alt: 'Riani & Rafly — Kebersamaan' },
    { src: 'assets/photos/bride-riani.jpg', alt: 'Siti Riani' },
    { src: 'assets/photos/groom-rafly.jpg', alt: 'Muhamad Rafly Kristiadi' }
  ];

  const WISHES_STORAGE_KEY = 'katsudoto_joglo_kayon_riani_rafly_wishes_v1';
  const INITIAL_WISHES = [
    {
      name: 'Keluarga Besar Karangsembung',
      time: 'Baru saja',
      message: 'Barakallahu lakuma wa baraka alaikuma wa jamaa bainakuma fii khair. Semoga Riani & Rafly menjadi keluarga sakinah, mawaddah, warahmah selamanya. Aamiin.',
      verified: true
    },
    {
      name: 'Sahabat Kampus & Kerja',
      time: 'Kemarin, 19:40',
      message: 'Selamat menempuh hidup baru Riani & Rafly! Semoga dilancarkan segala persiapan hingga hari H pada 22 Agustus 2027 nanti.',
      verified: true
    },
    {
      name: 'Nadia Putri',
      time: '28 Nov 2026, 16:15',
      message: 'MasyaAllah tabarakallah, ikut bahagia banget melihat kabar baik kalian berdua. Semoga langgeng dunia akhirat Riani & Rafly!',
      verified: true
    },
    {
      name: 'Rizky Pratama & Partner',
      time: '26 Nov 2026, 20:05',
      message: 'Happy wedding Rafly & Riani! Semoga rumah tangganya selalu dipenuhi keberkahan, ketenteraman, dan cinta kasih.',
      verified: false
    },
    {
      name: 'Ibu Hj. Aminah',
      time: '24 Nov 2026, 09:30',
      message: 'Doa terbaik untuk ananda Siti Riani dan Muhamad Rafly Kristiadi. Semoga Allah SWT senantiasa melimpahkan rahmat dan kebahagiaan.',
      verified: true
    },
    {
      name: 'Dinda Maharani',
      time: '22 Nov 2026, 14:22',
      message: 'Undangan Jawanya cantik sekali! InsyaAllah hadir di Cirebon nanti, sehat-sehat selalu calon pengantin!',
      verified: false
    }
  ];

  /* =========================================================================
     1. DEVICE CAPABILITY CHECK (FALLBACK ANIMATION FOR WEAK DEVICES)
     ========================================================================= */
  function checkLowPowerDevice() {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowCores = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2;
    const lowMem = navigator.deviceMemory && navigator.deviceMemory <= 2;
    const saveData = navigator.connection && navigator.connection.saveData === true;

    if (prefersReduced || lowCores || lowMem || saveData) {
      document.body.classList.add('low-power');
    }
  }

  /* =========================================================================
     2. GUEST NAME PERSONALIZATION FROM URL ?to=<nama tamu>
     ========================================================================= */
  function initGuestName() {
    const params = new URLSearchParams(window.location.search);
    const rawGuest = params.get('to') || params.get('kepada') || '';
    const cleaned = rawGuest.replace(/\+/g, ' ').trim();

    const guestEl = document.getElementById('guestNameDisplay');
    const wishNameInput = document.getElementById('wishNameInput');

    if (cleaned) {
      guestEl.textContent = cleaned;
      if (wishNameInput && !wishNameInput.value) {
        wishNameInput.value = cleaned;
      }
    } else {
      guestEl.textContent = 'Tamu Undangan';
    }
  }

  /* =========================================================================
     3. COVER GATE UNLOCK + FLOATING VINYL MUSIC CONTROLLER
     ========================================================================= */
  function initCoverAndMusic() {
    const coverGate = document.getElementById('coverGate');
    const btnOpen = document.getElementById('btnOpenInvitation');
    const bgMusic = document.getElementById('bgMusic');
    const btnMusic = document.getElementById('btnMusicToggle');
    const musicBadge = document.getElementById('musicStateBadge');
    const secHero = document.getElementById('secHero');

    let isPlaying = false;
    let wasPlayingBeforeVideo = false;

    function updateMusicUI(playing) {
      isPlaying = playing;
      if (!btnMusic) return;
      btnMusic.classList.toggle('is-paused', !playing);
      if (musicBadge) {
        musicBadge.innerHTML = playing ? '&#9835;' : '&#10074;&#10074;';
      }
    }

    function playMusicSafely() {
      if (!bgMusic) return;
      const playPromise = bgMusic.play();
      if (playPromise !== undefined) {
        playPromise
          .then(function () {
            updateMusicUI(true);
          })
          .catch(function () {
            updateMusicUI(false);
          });
      }
    }

    // Ensure page starts at very top while cover is locked
    window.scrollTo(0, 0);

    function spawnOpeningPetalsAndSparkles() {
      const fxWrap = document.getElementById('openingTransitionFX');
      const petalsLayer = document.getElementById('openingPetalsLayer');
      if (!fxWrap || !petalsLayer) return;

      petalsLayer.innerHTML = '';
      fxWrap.classList.add('is-active');

      const isLowPower = document.body.classList.contains('low-power');
      const petalCount = isLowPower ? 10 : 28;
      const sparkleCount = isLowPower ? 8 : 20;
      const tones = ['magenta', 'rose', 'ivory', 'magenta'];

      for (let i = 0; i < petalCount; i++) {
        const p = document.createElement('span');
        p.className = 'opening-petal ' + tones[i % tones.length];
        const sizeW = 10 + Math.round(Math.random() * 9);
        const sizeH = Math.round(sizeW * 1.28);
        const leftPct = 4 + Math.random() * 92;
        const delay = (0.35 + Math.random() * 2.5).toFixed(2) + 's';
        const dur = (5.4 + Math.random() * 2.8).toFixed(2) + 's';
        const swayMid = Math.round((Math.random() - 0.5) * 90) + 'px';
        const swayEnd = Math.round((Math.random() - 0.5) * 120) + 'px';

        p.style.width = sizeW + 'px';
        p.style.height = sizeH + 'px';
        p.style.left = leftPct.toFixed(1) + '%';
        p.style.setProperty('--delay', delay);
        p.style.setProperty('--dur', dur);
        p.style.setProperty('--sway-mid', swayMid);
        p.style.setProperty('--sway-end', swayEnd);
        petalsLayer.appendChild(p);
      }

      for (let j = 0; j < sparkleCount; j++) {
        const s = document.createElement('span');
        s.className = 'opening-sparkle';
        s.style.left = (15 + Math.random() * 70).toFixed(1) + '%';
        s.style.top = (28 + Math.random() * 50).toFixed(1) + '%';
        s.style.setProperty('--delay', (0.3 + Math.random() * 2.0).toFixed(2) + 's');
        s.style.setProperty('--dur', (3.0 + Math.random() * 1.8).toFixed(2) + 's');
        s.style.setProperty('--dx', Math.round((Math.random() - 0.5) * 72) + 'px');
        petalsLayer.appendChild(s);
      }

      setTimeout(function () {
        fxWrap.classList.remove('is-active');
        petalsLayer.innerHTML = '';
      }, 11000);
    }

    let isOpeningTriggered = false;

    if (btnOpen) {
      btnOpen.addEventListener('click', function () {
        if (isOpeningTriggered) return;
        isOpeningTriggered = true;

        // 1. Start audio immediately inside user click gesture
        playMusicSafely();

        // 2. Trigger button golden burst & slow multi-part Joglo + Kayon opening choreography
        btnOpen.classList.add('is-clicked');
        if (coverGate) {
          coverGate.classList.add('is-opening');
        }
        spawnOpeningPetalsAndSparkles();

        const invMain = document.getElementById('invitationMain');
        window.scrollTo({ top: 0, behavior: 'instant' });

        // 3. As Joglo doorway opens & Twin Kayon curtains slowly part (~1.95s), reveal Hero & start scroll observer
        setTimeout(function () {
          document.body.classList.remove('cover-locked');
          if (invMain) invMain.classList.add('is-revealing');
          if (secHero) secHero.classList.add('in-view');
          initScrollAnimations();

          if (btnMusic) {
            btnMusic.classList.remove('is-hidden');
            btnMusic.classList.add('pop-in');
          }
        }, 1950);

        // 4. Finalize cover gate hidden state after full 3.55s slow zoom-dissolve completes
        setTimeout(function () {
          if (coverGate) {
            coverGate.classList.add('is-opened');
            coverGate.classList.remove('is-opening');
          }
        }, 3600);
      });
    }

    if (btnMusic && bgMusic) {
      btnMusic.addEventListener('click', function () {
        if (bgMusic.paused) {
          playMusicSafely();
        } else {
          bgMusic.pause();
          updateMusicUI(false);
        }
      });
    }

    return {
      pauseForVideo: function () {
        if (bgMusic && !bgMusic.paused) {
          wasPlayingBeforeVideo = true;
          bgMusic.pause();
          updateMusicUI(false);
        }
      },
      resumeAfterVideo: function () {
        if (wasPlayingBeforeVideo) {
          wasPlayingBeforeVideo = false;
          playMusicSafely();
        }
      }
    };
  }

  /* =========================================================================
     4. INTERSECTION OBSERVER FOR GROW-IN ORNAMENTS & FADE-UP TEXT
     ========================================================================= */
  function initScrollAnimations() {
    const sections = document.querySelectorAll('.observe-sec');
    if (!('IntersectionObserver' in window)) {
      sections.forEach(function (sec) {
        sec.classList.add('in-view');
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.12
      }
    );

    sections.forEach(function (sec) {
      observer.observe(sec);
    });
  }

  /* =========================================================================
     5. CONDITIONAL SECTIONS: OUR FOOTAGE (7) & LIVE STREAMING (8)
     ========================================================================= */
  function initConditionalMediaSections(musicCtrl) {
    const params = new URLSearchParams(window.location.search);
    const footageUrl = WEDDING_CONFIG.footageVideoUrl.trim() || (params.get('footage') || '').trim();
    const liveUrl = WEDDING_CONFIG.liveStreamingUrl.trim() || (params.get('live') || '').trim();

    // Section 7: Our Footage
    const secFootage = document.getElementById('secFootage');
    const footageContainer = document.getElementById('footageContainer');
    if (footageUrl && secFootage && footageContainer) {
      secFootage.classList.remove('is-hidden');
      const ytMatch = footageUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/);
      if (ytMatch) {
        const iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube.com/embed/' + ytMatch[1] + '?rel=0';
        iframe.title = 'Our Footage — Riani & Rafly';
        iframe.loading = 'lazy';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        iframe.allowFullscreen = true;
        footageContainer.appendChild(iframe);
      } else {
        const video = document.createElement('video');
        video.src = footageUrl;
        video.controls = true;
        video.playsInline = true;
        video.preload = 'metadata';
        video.poster = 'assets/photos/couple-hero.jpg';
        video.addEventListener('play', function () {
          if (musicCtrl) musicCtrl.pauseForVideo();
        });
        video.addEventListener('pause', function () {
          if (musicCtrl) musicCtrl.resumeAfterVideo();
        });
        video.addEventListener('ended', function () {
          if (musicCtrl) musicCtrl.resumeAfterVideo();
        });
        footageContainer.appendChild(video);
      }
    }

    // Section 8: Live Streaming
    const secLive = document.getElementById('secLiveStream');
    const btnLive = document.getElementById('btnLiveStreamLink');
    if (liveUrl && secLive && btnLive) {
      secLive.classList.remove('is-hidden');
      btnLive.href = liveUrl;
    }
  }

  /* =========================================================================
     6. OUR GALLERY CAROUSEL + SWIPE + FULL-SCREEN LIGHTBOX
     ========================================================================= */
  function initGallery() {
    let currentIndex = 0;
    const activeImg = document.getElementById('galleryActiveImg');
    const viewport = document.getElementById('galleryViewport');
    const btnPrev = document.getElementById('galleryPrev');
    const btnNext = document.getElementById('galleryNext');
    const thumbBtns = Array.from(document.querySelectorAll('#galleryThumbs .thumb-btn'));

    const modal = document.getElementById('lightboxModal');
    const lbImg = document.getElementById('lightboxImg');
    const lbCounter = document.getElementById('lightboxCounter');
    const lbClose = document.getElementById('lightboxClose');
    const lbPrev = document.getElementById('lightboxPrev');
    const lbNext = document.getElementById('lightboxNext');

    if (!activeImg) return;

    function setSlide(idx) {
      const total = GALLERY_PHOTOS.length;
      currentIndex = ((idx % total) + total) % total;
      const item = GALLERY_PHOTOS[currentIndex];

      activeImg.style.opacity = '0.35';
      setTimeout(function () {
        activeImg.src = item.src;
        activeImg.alt = item.alt;
        activeImg.style.opacity = '1';
      }, 130);

      thumbBtns.forEach(function (btn, i) {
        btn.classList.toggle('active', i === currentIndex);
      });

      if (modal && !modal.hidden) {
        lbImg.src = item.src;
        lbImg.alt = item.alt;
        lbCounter.textContent = (currentIndex + 1) + ' / ' + total;
      }
    }

    if (btnPrev) btnPrev.addEventListener('click', function () { setSlide(currentIndex - 1); });
    if (btnNext) btnNext.addEventListener('click', function () { setSlide(currentIndex + 1); });

    thumbBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
        setSlide(idx);
      });
    });

    // Touch swipe on main carousel viewport
    let touchStartX = 0;
    if (viewport) {
      viewport.addEventListener('touchstart', function (e) {
        if (e.changedTouches && e.changedTouches[0]) {
          touchStartX = e.changedTouches[0].screenX;
        }
      }, { passive: true });

      viewport.addEventListener('touchend', function (e) {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        const diff = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(diff) > 38) {
          setSlide(diff < 0 ? currentIndex + 1 : currentIndex - 1);
        }
      }, { passive: true });

      // Tap / Enter to open Lightbox
      viewport.addEventListener('click', openLightbox);
      viewport.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox();
        }
      });
    }

    function openLightbox() {
      if (!modal) return;
      const item = GALLERY_PHOTOS[currentIndex];
      lbImg.src = item.src;
      lbImg.alt = item.alt;
      lbCounter.textContent = (currentIndex + 1) + ' / ' + GALLERY_PHOTOS.length;
      modal.hidden = false;
    }

    function closeLightbox() {
      if (!modal) return;
      modal.hidden = true;
    }

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', function () { setSlide(currentIndex - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { setSlide(currentIndex + 1); });
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closeLightbox();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (!modal || modal.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') setSlide(currentIndex - 1);
      if (e.key === 'ArrowRight') setSlide(currentIndex + 1);
    });
  }

  /* =========================================================================
     7. LIVE COUNTDOWN (22 AGUSTUS 2027 08.00 WIB) & GOOGLE CALENDAR LINK
     ========================================================================= */
  function initCountdownAndCalendar() {
    const targetTime = new Date(WEDDING_CONFIG.weddingDateISO).getTime();
    const elDays = document.getElementById('cdDays');
    const elHours = document.getElementById('cdHours');
    const elMinutes = document.getElementById('cdMinutes');
    const elSeconds = document.getElementById('cdSeconds');
    const btnCal = document.getElementById('btnAddCalendar');

    function pad2(n) {
      return String(n).padStart(2, '0');
    }

    function tick() {
      const now = Date.now();
      const diff = Math.max(0, targetTime - now);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      if (elDays) elDays.textContent = String(days);
      if (elHours) elHours.textContent = pad2(hours);
      if (elMinutes) elMinutes.textContent = pad2(minutes);
      if (elSeconds) elSeconds.textContent = pad2(seconds);
    }

    tick();
    setInterval(tick, 1000);

    if (btnCal) {
      const details =
        'Pernikahan Siti Riani & Muhamad Rafly Kristiadi\n' +
        'Akad Nikah: 08.00 WIB s/d selesai\n' +
        'Resepsi: 09.00 WIB s/d selesai\n' +
        'Lokasi: ' + WEDDING_CONFIG.venueAddress + '\n' +
        'Maps: ' + WEDDING_CONFIG.mapsUrl;

      const gcalUrl =
        'https://calendar.google.com/calendar/render?action=TEMPLATE' +
        '&text=' + encodeURIComponent(WEDDING_CONFIG.coupleTitle) +
        '&dates=' + WEDDING_CONFIG.calendarStartUTC + '/' + WEDDING_CONFIG.calendarEndUTC +
        '&details=' + encodeURIComponent(details) +
        '&location=' + encodeURIComponent(WEDDING_CONFIG.venueAddress) +
        '&ctz=Asia/Jakarta';

      btnCal.href = gcalUrl;
    }
  }

  /* =========================================================================
     8. WEDDING GIFT COPY-TO-CLIPBOARD + TOAST CONFIRMATION
     ========================================================================= */
  function showToast(msg) {
    const toast = document.getElementById('copyToast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2400);
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  function initGiftCopyButtons() {
    const copyBtns = document.querySelectorAll('.btn-copy-acc');
    copyBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const accNumber = btn.getAttribute('data-copy') || '';
        if (!accNumber) return;

        copyTextToClipboard(accNumber).then(function () {
          const label = btn.querySelector('.copy-label');
          btn.classList.add('copied');
          if (label) label.textContent = 'Tersalin ✓';
          showToast('Nomor DANA ' + accNumber + ' berhasil disalin!');

          setTimeout(function () {
            btn.classList.remove('copied');
            if (label) label.textContent = 'Salin';
          }, 2200);
        });
      });
    });
  }

  /* =========================================================================
     9. WEDDING WISH FORM + VERIFIED COMMENTS + "SHOW MORE COMMENTS"
     ========================================================================= */
  function initWeddingWishes() {
    const form = document.getElementById('wishForm');
    const nameInput = document.getElementById('wishNameInput');
    const msgInput = document.getElementById('wishMessageInput');
    const listEl = document.getElementById('wishList');
    const moreWrap = document.getElementById('wishMoreWrap');
    const btnMore = document.getElementById('btnShowMoreWishes');

    if (!listEl || !form) return;

    const PAGE_SIZE = 4;
    let visibleCount = PAGE_SIZE;
    let wishes = loadWishes();

    function loadWishes() {
      try {
        const saved = localStorage.getItem(WISHES_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch (_) {
        // Ignore storage errors in private mode
      }
      return INITIAL_WISHES.slice();
    }

    function saveWishes(data) {
      try {
        localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(data));
      } catch (_) {
        // Ignore storage errors
      }
    }

    function formatNowTimestamp() {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      const d = new Date();
      const day = String(d.getDate()).padStart(2, '0');
      const mon = months[d.getMonth()];
      const yr = d.getFullYear();
      const hr = String(d.getHours()).padStart(2, '0');
      const min = String(d.getMinutes()).padStart(2, '0');
      return day + ' ' + mon + ' ' + yr + ', ' + hr + ':' + min;
    }

    function renderWishes() {
      listEl.innerHTML = '';
      const slice = wishes.slice(0, visibleCount);

      slice.forEach(function (w) {
        const card = document.createElement('article');
        card.className = 'wish-card';

        const header = document.createElement('div');
        header.className = 'wish-card-header';

        const author = document.createElement('span');
        author.className = 'wish-author';
        author.textContent = w.name;

        if (w.verified) {
          const badge = document.createElement('span');
          badge.className = 'verified-badge';
          badge.title = 'Tamu Terverifikasi';
          badge.setAttribute('aria-label', 'Tamu Terverifikasi');
          badge.textContent = '✓';
          author.appendChild(badge);
        }

        const time = document.createElement('span');
        time.className = 'wish-timestamp';
        time.textContent = w.time;

        header.appendChild(author);
        header.appendChild(time);

        const body = document.createElement('p');
        body.className = 'wish-body';
        body.textContent = w.message;

        card.appendChild(header);
        card.appendChild(body);
        listEl.appendChild(card);
      });

      if (moreWrap) {
        moreWrap.classList.toggle('is-hidden', visibleCount >= wishes.length);
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const nameVal = (nameInput.value || '').trim();
      const msgVal = (msgInput.value || '').trim();

      if (!nameVal) {
        nameInput.focus();
        showToast('Mohon isi nama Anda terlebih dahulu');
        return;
      }
      if (!msgVal) {
        msgInput.focus();
        showToast('Mohon tulis ucapan & doa terbaik Anda');
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const isInvitedGuest = Boolean((params.get('to') || '').trim());

      const newWish = {
        name: nameVal,
        time: formatNowTimestamp(),
        message: msgVal,
        verified: isInvitedGuest || true
      };

      wishes.unshift(newWish);
      saveWishes(wishes);
      msgInput.value = '';
      if (visibleCount < PAGE_SIZE) visibleCount = PAGE_SIZE;
      renderWishes();
      showToast('Terima kasih atas doa & ucapan Anda!');
    });

    if (btnMore) {
      btnMore.addEventListener('click', function () {
        visibleCount += PAGE_SIZE;
        renderWishes();
      });
    }

    renderWishes();
  }

  /* =========================================================================
     BOOTSTRAP ON DOM READY
     ========================================================================= */
  document.addEventListener('DOMContentLoaded', function () {
    checkLowPowerDevice();
    initGuestName();
    const musicCtrl = initCoverAndMusic();
    initConditionalMediaSections(musicCtrl);
    initGallery();
    initCountdownAndCalendar();
    initGiftCopyButtons();
    initWeddingWishes();
  });
})();
