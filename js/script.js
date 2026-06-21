/* =========================================================
   Shri Palasiddha Swami Math — script.js
   ========================================================= */
(function(){
  "use strict";

  var translations = null;
  var currentLang = localStorage.getItem('psm_lang') || 'mr';

  /* ---------- Load translations.json ---------- */
  function loadTranslations(cb){
    fetch('js/translations.json')
      .then(function(r){ return r.json(); })
      .then(function(data){ translations = data; cb(); })
      .catch(function(err){ console.error('Translation load failed', err); cb(); });
  }

  /* ---------- Apply language to DOM ---------- */
  function applyLanguage(lang){
    if(!translations) return;
    currentLang = lang;
    localStorage.setItem('psm_lang', lang);
    document.documentElement.setAttribute('lang', lang === 'mr' ? 'mr' : 'en');
    document.documentElement.setAttribute('data-lang', lang);

    var dict = translations[lang] || translations.mr;

    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var key = el.getAttribute('data-i18n');
      if(dict[key] !== undefined){
        el.innerHTML = dict[key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function(el){
      var key = el.getAttribute('data-i18n-placeholder');
      if(dict[key] !== undefined) el.setAttribute('placeholder', dict[key]);
    });

    if(dict.meta_title) document.title = dict.meta_title;
    var metaDesc = document.querySelector('meta[name="description"]');
    if(metaDesc && dict.meta_desc) metaDesc.setAttribute('content', dict.meta_desc);

    document.querySelectorAll('.lang-menu button').forEach(function(btn){
      btn.classList.toggle('active', btn.getAttribute('data-setlang') === lang);
    });
    var labelEl = document.getElementById('currentLangLabel');
    if(labelEl) labelEl.textContent = lang === 'mr' ? 'मराठी' : 'English';
  }

  /* ---------- Language Dropdown ---------- */
  function setupLangDropdown(){
    var toggleBtn = document.getElementById('langToggleBtn');
    var menu = document.getElementById('langMenu');
    if(!toggleBtn || !menu) return;

    toggleBtn.addEventListener('click', function(e){
      e.stopPropagation();
      menu.classList.toggle('show');
    });
    document.addEventListener('click', function(){ menu.classList.remove('show'); });

    menu.querySelectorAll('button[data-setlang]').forEach(function(btn){
      btn.addEventListener('click', function(){
        applyLanguage(this.getAttribute('data-setlang'));
        menu.classList.remove('show');
      });
    });
  }

  /* ---------- Font size A- A A+ ---------- */
  function setupFontScale(){
    var buttons = document.querySelectorAll('[data-fontscale-btn]');
    buttons.forEach(function(btn){
      btn.addEventListener('click', function(){
        var val = this.getAttribute('data-fontscale-btn');
        document.documentElement.setAttribute('data-fontscale', val);
        localStorage.setItem('psm_fontscale', val);
      });
    });
    var saved = localStorage.getItem('psm_fontscale');
    if(saved) document.documentElement.setAttribute('data-fontscale', saved);
  }

  /* ---------- Dark mode toggle ---------- */
  function setupDarkMode(){
    var btn = document.getElementById('darkModeToggle');
    if(!btn) return;
    var saved = localStorage.getItem('psm_theme');
    if(saved === 'dark') document.documentElement.setAttribute('data-theme','dark');
    btn.addEventListener('click', function(){
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if(isDark){
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('psm_theme','light');
      } else {
        document.documentElement.setAttribute('data-theme','dark');
        localStorage.setItem('psm_theme','dark');
      }
    });
  }

  /* ---------- Sticky nav ---------- */
  function setupStickyNav(){
    var nav = document.getElementById('mainNav');
    if(!nav) return;
    window.addEventListener('scroll', function(){
      nav.classList.toggle('is-sticky', window.scrollY > 60);
    });
  }

  /* ---------- Hero slider ---------- */
  function setupHeroSlider(){
    var slides = document.querySelectorAll('.hero-slide');
    var dots = document.querySelectorAll('.hero-dots button');
    if(!slides.length) return;
    var idx = 0;
    function show(i){
      slides.forEach(function(s,si){ s.classList.toggle('active', si===i); });
      dots.forEach(function(d,di){ d.classList.toggle('active', di===i); });
      idx = i;
    }
    dots.forEach(function(d,i){ d.addEventListener('click', function(){ show(i); }); });
    setInterval(function(){ show((idx+1) % slides.length); }, 5000);
  }

  /* ---------- Scroll reveal ---------- */
  function setupReveal(){
    var items = document.querySelectorAll('.reveal');
    if(!('IntersectionObserver' in window)){
      items.forEach(function(el){ el.classList.add('in'); });
      return;
    }
    var obs = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){ entry.target.classList.add('in'); obs.unobserve(entry.target); }
      });
    }, {threshold:.15});
    items.forEach(function(el){ obs.observe(el); });
  }

  /* ---------- Animated counters ---------- */
  function setupCounters(){
    var counters = document.querySelectorAll('.counter-num[data-count]');
    if(!counters.length || !('IntersectionObserver' in window)) return;
    var obs = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, {threshold:.4});
    counters.forEach(function(el){ obs.observe(el); });
  }
  function animateCounter(el){
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1400, start = null;
    function step(ts){
      if(!start) start = ts;
      var progress = Math.min((ts-start)/dur, 1);
      el.textContent = Math.floor(progress * target).toLocaleString() + suffix;
      if(progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString() + suffix;
    }
    requestAnimationFrame(step);
  }

  /* ---------- Gallery filter + lightbox ---------- */
  function setupGallery(){
    var filterBtns = document.querySelectorAll('.gallery-filter button');
    var items = document.querySelectorAll('.gallery-item');
    filterBtns.forEach(function(btn){
      btn.addEventListener('click', function(){
        filterBtns.forEach(function(b){ b.classList.remove('active'); });
        this.classList.add('active');
        var cat = this.getAttribute('data-filter');
        items.forEach(function(it){
          var show = cat === 'all' || it.getAttribute('data-category') === cat;
          it.style.display = show ? '' : 'none';
        });
      });
    });

    var overlay = document.getElementById('lightboxOverlay');
    var box = document.getElementById('lightboxContent');
    if(!overlay || !box) return;
    items.forEach(function(it){
      it.addEventListener('click', function(){
        var label = this.getAttribute('data-label') || '';
        var icon = this.querySelector('.media-block i');
        var iconClass = icon ? icon.className : 'bi bi-image';
        box.innerHTML = '<div class="media-block"><i class="'+iconClass+'"></i><span>'+label+'</span></div><p class="mt-2 mb-0">'+label+'</p>';
        overlay.classList.add('show');
      });
    });
    overlay.addEventListener('click', function(e){
      if(e.target === overlay || e.target.classList.contains('lightbox-close')) overlay.classList.remove('show');
    });
  }

  /* ---------- Quotes rotator ---------- */
  function setupQuotes(){
    var quotes = document.querySelectorAll('.quote-slide');
    if(quotes.length < 2) return;
    var idx = 0;
    setInterval(function(){
      quotes[idx].classList.remove('active');
      idx = (idx+1) % quotes.length;
      quotes[idx].classList.add('active');
    }, 4500);
  }

  /* ---------- Scroll to top ---------- */
  function setupScrollTop(){
    var btn = document.getElementById('scrollTopBtn');
    if(!btn) return;
    window.addEventListener('scroll', function(){
      btn.classList.toggle('show', window.scrollY > 400);
    });
    btn.addEventListener('click', function(){ window.scrollTo({top:0, behavior:'smooth'}); });
  }

  /* ---------- Contact form (frontend only) ---------- */
  function setupContactForm(){
    var form = document.getElementById('contactForm');
    if(!form) return;
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var alertBox = document.getElementById('formAlert');
      if(alertBox){
        alertBox.classList.remove('d-none');
        setTimeout(function(){ alertBox.classList.add('d-none'); }, 4000);
      }
      form.reset();
    });
  }

  /* ---------- Page loader ---------- */
  function hideLoader(){
    var loader = document.getElementById('pageLoader');
    if(!loader) return;
    loader.style.opacity = 0;
    setTimeout(function(){ loader.style.display='none'; }, 500);
  }

  /* ---------- Init ---------- */
  document.addEventListener('DOMContentLoaded', function(){
    loadTranslations(function(){
      applyLanguage(currentLang);
      hideLoader();
    });
    setupLangDropdown();
    setupFontScale();
    setupDarkMode();
    setupStickyNav();
    setupHeroSlider();
    setupReveal();
    setupCounters();
    setupGallery();
    setupQuotes();
    setupScrollTop();
    setupContactForm();

    // collapse mobile nav on link click
    document.querySelectorAll('#mainNavCollapse .nav-link').forEach(function(link){
      link.addEventListener('click', function(){
        var collapseEl = document.getElementById('mainNavCollapse');
        if(collapseEl && collapseEl.classList.contains('show')){
          new bootstrap.Collapse(collapseEl).hide();
        }
      });
    });
  });

  window.addEventListener('load', hideLoader);
})();
