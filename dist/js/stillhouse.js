/* Stillhouse Unified Single-Page Motion Engine & Duplicate-Free Hydration System */
(function(window){
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var usedMediaIds = new Set(); // Strict Duplicate Media Prevention Set

  function initStillhouseEngine(){
    if(typeof gsap === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    /* ---------------- Lenis smooth scroll ---------------- */
    var lenis;
    if(!reduceMotion && window.Lenis){
      lenis = new Lenis({
        duration: 1.8,
        easing: function(t){ return 1 - Math.pow(1 - t, 4); },
        smoothWheel: true,
        wheelMultiplier: 0.78,
        touchMultiplier: 1.1
      });
      lenis.on('scroll', function(){ ScrollTrigger.update(); });
      gsap.ticker.add(function(time){ lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
      window.stillhouseLenis = lenis;
    }

    /* ---------------- Custom Cursor & Ring ---------------- */
    var cur = document.getElementById('cur');
    var ring = document.getElementById('curRing');
    var curLabel = document.getElementById('curLabel');
    if(cur && ring && !reduceMotion && window.matchMedia('(hover:hover)').matches){
      var mx=0,my=0,rx=0,ry=0;
      window.addEventListener('mousemove', function(e){ 
        mx=e.clientX; my=e.clientY; 
        cur.style.left=mx+'px'; cur.style.top=my+'px'; 
      });
      gsap.ticker.add(function(){
        rx += (mx-rx)*0.18; ry += (my-ry)*0.18;
        ring.style.left=rx+'px'; ring.style.top=ry+'px';
      });

      bindCursorHoverEvents();

      window.addEventListener('mousedown', function(){
        gsap.fromTo(ring, { scale:1 }, { scale:0.55, duration:0.12, ease:'power2.in', overwrite:'auto' });
      });
      window.addEventListener('mouseup', function(){
        gsap.to(ring, { scale:1, duration:0.5, ease:'elastic.out(1,0.35)' });
      });
    } else if(cur && ring){
      cur.style.display='none'; ring.style.display='none';
    }

    /* ---------------- Magnetic Liquid-Glass Buttons & Interactive Systems ---------------- */
    initMagneticLiquidButtons();
    initReactiveTypography();
    initHeroDepthParallax();
    initCinematicVirtualCamera();
    initSignatureExperiencesSection();
    initSectionBasedExperience();
    initFeaturedStoryModal();
    initLiveCounters();
    initBeforeAfterSlider();
    initGlobalCardDepthInteraction();

    /* ---------------- Camera Shutter Opening Page Loader ---------------- */
    var loader = document.getElementById('loader');
    if(loader){
      var dismissed = false;
      function dismissLoader(){
        if(dismissed) return;
        dismissed = true;
        loader.style.opacity = '0';
        loader.style.pointerEvents = 'none';
        setTimeout(function(){
          loader.style.display = 'none';
          loader.style.visibility = 'hidden';
          animateHeroEntrance();
        }, 400);
      }

      // Hard Failsafe: Guarantee loader auto-dismisses after 1.2s MAX
      setTimeout(dismissLoader, 1200);

      var pct = { v:0 };
      var pctEl = document.getElementById('loaderPct');
      var barEl = document.getElementById('loaderBar');
      var aperture = document.getElementById('loaderAperture');

      if(aperture){
        gsap.to(aperture, { rotation: 180, duration: 0.8, ease: 'power2.inOut' });
      }

      gsap.to(pct, {
        v: 100,
        duration: 0.8,
        ease: 'power3.inOut',
        onUpdate: function(){
          var val = Math.round(pct.v);
          if(pctEl) pctEl.textContent = val;
          if(barEl) barEl.style.height = val + '%';
        },
        onComplete: dismissLoader
      });
    } else {
      animateHeroEntrance();
    }

    function animateHeroEntrance(){
      var navHeader = document.getElementById('nav');
      var tl = gsap.timeline();

      tl.to('#heroMedia', {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.5,
        ease: 'expo.out'
      })
      .fromTo('#heroImg', 
        { scale: 1.15 },
        { scale: 1.0, duration: 2.5, ease: 'power2.out' },
        '-=1.2'
      )
      .fromTo('#heroEyebrow',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' },
        '-=1.8'
      )
      .fromTo('#heroLine1, #heroLine2',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1.0, ease: 'power3.out', stagger: 0.15 },
        '-=1.4'
      )
      .fromTo('#heroSub',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' },
        '-=1.0'
      )
      .fromTo(navHeader,
        { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' },
        '-=0.6'
      );
    }

    /* ---------------- Mobile Menu Navigation Toggle ---------------- */
    var mobileToggle = document.getElementById('mobileNavToggle');
    var mobileMenu = document.getElementById('mobileMenuOverlay');
    if(mobileToggle && mobileMenu){
      mobileToggle.addEventListener('click', function(){
        var active = mobileMenu.classList.toggle('active');
        mobileToggle.textContent = active ? 'Close' : 'Menu';
      });
    }

    /* ---------------- Fixed Header Glass Background on Scroll ---------------- */
    var navHeader = document.getElementById('nav');
    if(navHeader){
      window.addEventListener('scroll', function(){
        if(window.scrollY > 40){
          navHeader.classList.add('scrolled');
        } else {
          navHeader.classList.remove('scrolled');
        }
      });
    }

    /* ---------------- Smooth Anchor Links ---------------- */
    document.querySelectorAll('a[href^="#"]').forEach(function(anchor){
      anchor.addEventListener('click', function(e){
        var targetId = anchor.getAttribute('href');
        if(targetId && targetId !== '#'){
          var targetEl = document.querySelector(targetId);
          if(targetEl){
            e.preventDefault();
            if(window.stillhouseLenis){
              window.stillhouseLenis.scrollTo(targetEl, { offset: -60 });
            } else {
              targetEl.scrollIntoView({ behavior: 'smooth' });
            }
          }
        }
      });
    });

    /* ---------------- Exposure Rail tracking ---------------- */
    var rail = document.getElementById('rail');
    var railChapter = document.getElementById('railChapter');
    var railStops = document.getElementById('railStops');

    if(rail && railChapter && railStops){
      var scenes = [
        { id: 'hero', name: 'I — Arrival' },
        { id: 'signature-stories', name: 'II — Signature Stories' },
        { id: 'manifesto', name: 'III — Statement' },
        { id: 'work', name: 'IV — Selected Work' },
        { id: 'pinnedExhibition', name: 'V — 25 Downtown' },
        { id: 'services', name: 'VI — Services' },
        { id: 'projects', name: 'VII — Stories' },
        { id: 'films', name: 'VIII — Motion' },
        { id: 'archive', name: 'IX — Archive' },
        { id: 'about', name: 'X — Studio' },
        { id: 'process', name: 'XI — Method' },
        { id: 'testimonialsSection', name: 'XII — Reflections' },
        { id: 'contact', name: 'XIII — Begin' }
      ];

      var html = '<div class="needle" id="railNeedle"></div>';
      scenes.forEach(function(s, idx){
        html += '<span class="stop-tick" data-index="' + idx + '" title="' + s.name + '"></span>';
      });
      railStops.innerHTML = html;

      scenes.forEach(function(scene, idx){
        var el = document.getElementById(scene.id);
        if(!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 60%',
          end: 'bottom 40%',
          onEnter: function(){ updateRail(idx); },
          onEnterBack: function(){ updateRail(idx); }
        });
      });

      function updateRail(idx){
        if(railChapter) railChapter.textContent = scenes[idx].name;
        var ticks = railStops.querySelectorAll('.stop-tick');
        ticks.forEach(function(t, i){
          if(i === idx) t.classList.add('active');
          else t.classList.remove('active');
        });
        var needle = document.getElementById('railNeedle');
        if(needle && ticks[idx]){
          var offset = ticks[idx].offsetLeft;
          gsap.to(needle, { left: offset + 'px', duration: 0.4, ease: 'power2.out' });
        }
      }
    }

    initPinnedCameraExhibition();
    bindDynamicAnimations();
    hydrateAllSectionsNoDuplicates();
    initPublicContactForm();
    initLightboxModal();
  }

  /* ---------------- Strict Duplicate Media Prevention Set Helper ---------------- */
  function getUniquePhoto(photosList, filterFn){
    for(var i=0; i<photosList.length; i++){
      var p = photosList[i];
      if(!usedMediaIds.has(p.id) && !usedMediaIds.has(p.file_path)){
        if(!filterFn || filterFn(p)){
          usedMediaIds.add(p.id);
          usedMediaIds.add(p.file_path);
          return p;
        }
      }
    }
    for(var j=0; j<photosList.length; j++){
      var p2 = photosList[j];
      if(!usedMediaIds.has(p2.id) && !usedMediaIds.has(p2.file_path)){
        usedMediaIds.add(p2.id);
        usedMediaIds.add(p2.file_path);
        return p2;
      }
    }
    return photosList[0] || null;
  }

  /* --- STILLHOUSE PRE-RENDERED STATIC PREVIEW DATA ENGINE --- */
var STILLHOUSE_STATIC_PHOTOS = [{"id":3,"title":"Sacred Ceremony — Candid Light","slug":"sacred-ceremony-candid-light","description":"Candid documentation of ritual moments under natural warm light.","file_path":"/uploads/photos/krishna-03-candid-01.jpg","thumbnail_path":"/uploads/photos/krishna-03-candid-01.jpg","alt_text":"Candid ceremony moment","category":"Ceremony","project_id":null,"location":"Grand Sanctuary","captured_at":null,"tags":null,"featured":1,"published":1,"homepage_visible":1,"template":"portrait","sort_order":1,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-13 09:57:34","file_hash":null,"in_gallery":1},{"id":23,"title":"Krishna Reference Collection — Plate #11","slug":"krishna-ref-plate-11-1786533456943","description":"Imported from Krishna Photography Reference Collection","file_path":"/uploads/photos/krishna-ref-photo-011.jpg","thumbnail_path":"/uploads/photos/krishna-ref-photo-011.jpg","alt_text":"Krishna Reference Collection — Plate #11","category":"Editorial","project_id":null,"location":"Reference Archive","captured_at":null,"tags":null,"featured":0,"published":1,"homepage_visible":0,"template":"portrait","sort_order":1,"created_at":"2026-08-12 11:17:36","updated_at":"2026-08-12 12:39:58","file_hash":"d8d8434a373e4e9878bbc9a1d593d754ee40fcd822dd853009a9ead368a726a0","in_gallery":1},{"id":1,"title":"The First Look","slug":"first-look-sacred-vows","description":"Editorial documentary wedding photography capturing sacred vows and emotional resonance.","file_path":"/uploads/photos/krishna-01-wedding-01.jpg","thumbnail_path":"/uploads/photos/krishna-01-wedding-01.jpg","alt_text":"Wedding ceremony photograph","category":"Wedding","project_id":null,"location":"Royal Estate","captured_at":null,"tags":null,"featured":1,"published":1,"homepage_visible":1,"template":"portrait","sort_order":2,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-13 09:57:34","file_hash":null,"in_gallery":1},{"id":13,"title":"Krishna Reference Collection — Plate #01","slug":"krishna-ref-plate-1-1786533443612","description":"Imported from Krishna Photography Reference Collection","file_path":"/uploads/photos/krishna-ref-photo-001.jpg","thumbnail_path":"/uploads/photos/krishna-ref-photo-001.jpg","alt_text":"Krishna Reference Collection — Plate #01","category":"Wedding","project_id":null,"location":"Reference Archive","captured_at":null,"tags":null,"featured":0,"published":1,"homepage_visible":0,"template":"portrait","sort_order":2,"created_at":"2026-08-12 11:17:23","updated_at":"2026-08-12 12:39:58","file_hash":"18bb774b00a821a5c647c9f4e399098900859c3b1d6f69cf0ee7421354d4ce7b","in_gallery":1},{"id":2,"title":"Golden Hour Couple Monogram","slug":"golden-hour-couple-monogram","description":"Warm golden hour portraiture capturing intimate connection.","file_path":"/uploads/photos/krishna-02-wedding-02.jpg","thumbnail_path":"/uploads/photos/krishna-02-wedding-02.jpg","alt_text":"Golden hour wedding portrait","category":"Wedding","project_id":null,"location":"Sunset Grounds","captured_at":null,"tags":null,"featured":1,"published":1,"homepage_visible":1,"template":"landscape","sort_order":3,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-13 09:57:34","file_hash":null,"in_gallery":1},{"id":4,"title":"Natural Light Portrait Study","slug":"natural-light-portrait-study","description":"Fine art portraiture with soft directional window illumination.","file_path":"/uploads/photos/krishna-04-portrait-01.jpeg","thumbnail_path":"/uploads/photos/krishna-04-portrait-01.jpeg","alt_text":"Fine art portrait study","category":"Portraiture","project_id":null,"location":"Studio Sanctuary","captured_at":null,"tags":null,"featured":1,"published":1,"homepage_visible":1,"template":"editorial","sort_order":4,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-12 07:18:55","file_hash":null,"in_gallery":1},{"id":5,"title":"Sacred Vows — Ritual Geometry","slug":"sacred-vows-ritual-geometry","description":"Geometric composition of ceremony rituals.","file_path":"/uploads/photos/krishna-05-ceremony-01.jpg","thumbnail_path":"/uploads/photos/krishna-05-ceremony-01.jpg","alt_text":"Ceremony ritual photography","category":"Ceremony","project_id":null,"location":"Palace Courtyard","captured_at":null,"tags":null,"featured":1,"published":1,"homepage_visible":1,"template":"landscape","sort_order":5,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-12 07:18:55","file_hash":null,"in_gallery":1},{"id":6,"title":"Reception Celebration & Joy","slug":"reception-celebration-and-joy","description":"High-energy reception documentary photography.","file_path":"/uploads/photos/krishna-06-reception-01.jpg","thumbnail_path":"/uploads/photos/krishna-06-reception-01.jpg","alt_text":"Reception celebration photography","category":"Reception","project_id":null,"location":"Estate Ballroom","captured_at":null,"tags":null,"featured":1,"published":1,"homepage_visible":1,"template":"cinematic","sort_order":6,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-12 07:18:55","file_hash":null,"in_gallery":1},{"id":7,"title":"High Desert Shadow Study","slug":"high-desert-shadow-study","description":"Architectural portraiture exploring light geometric shadows.","file_path":"/uploads/photos/krishna-editorial-01.jpg","thumbnail_path":"/uploads/photos/krishna-editorial-01.jpg","alt_text":"Architectural shadow study","category":"Editorial","project_id":null,"location":"Marfa","captured_at":null,"tags":null,"featured":1,"published":1,"homepage_visible":1,"template":"editorial","sort_order":7,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-12 07:18:55","file_hash":null,"in_gallery":1},{"id":8,"title":"Full Frame Natural Monochrom","slug":"full-frame-natural-monochrom","description":"Full format portrait with zero artificial fill light.","file_path":"/uploads/photos/krishna-portrait-hero.jpeg","thumbnail_path":"/uploads/photos/krishna-portrait-hero.jpeg","alt_text":"Full frame portrait","category":"Portraiture","project_id":null,"location":"Paris","captured_at":null,"tags":null,"featured":1,"published":1,"homepage_visible":1,"template":"portrait","sort_order":8,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-12 07:18:55","file_hash":null,"in_gallery":1},{"id":9,"title":"Ceremony Ritual & Light","slug":"ceremony-ritual-and-light","description":"Deep shadow detail in historic ceremony setting.","file_path":"/uploads/photos/krishna-ceremony-hero.jpg","thumbnail_path":"/uploads/photos/krishna-ceremony-hero.jpg","alt_text":"Ceremony light study","category":"Ceremony","project_id":null,"location":"Kyoto","captured_at":null,"tags":null,"featured":1,"published":1,"homepage_visible":1,"template":"landscape","sort_order":9,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-12 07:18:55","file_hash":null,"in_gallery":1},{"id":10,"title":"Midnight Celebration Monogram","slug":"midnight-celebration-monogram","description":"Cinematic night celebration captured on high dynamic range optics.","file_path":"/uploads/photos/krishna-reception-hero.jpg","thumbnail_path":"/uploads/photos/krishna-reception-hero.jpg","alt_text":"Night celebration portrait","category":"Reception","project_id":null,"location":"Milan","captured_at":null,"tags":null,"featured":1,"published":1,"homepage_visible":1,"template":"cinematic","sort_order":10,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-12 07:18:55","file_hash":null,"in_gallery":1},{"id":11,"title":"Hero Ceremony Plate","slug":"hero-ceremony-plate","description":"Primary homepage hero photographic monograph.","file_path":"/uploads/photos/krishna-hero-01.jpg","thumbnail_path":"/uploads/photos/krishna-hero-01.jpg","alt_text":"Hero ceremony photograph","category":"Wedding","project_id":null,"location":"London","captured_at":null,"tags":null,"featured":1,"published":1,"homepage_visible":1,"template":"hero","sort_order":11,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-12 07:18:55","file_hash":null,"in_gallery":1},{"id":12,"title":"Wide Estate Portrait Monograph","slug":"wide-estate-portrait-monograph","description":"Wide aspect ratio landscape photograph of historic estate grounds.","file_path":"/uploads/photos/krishna-profile-hero.png","thumbnail_path":"/uploads/photos/krishna-profile-hero.png","alt_text":"Wide estate wedding portrait","category":"Wedding","project_id":null,"location":"Cotswolds","captured_at":null,"tags":null,"featured":1,"published":1,"homepage_visible":1,"template":"hero","sort_order":12,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-12 07:18:55","file_hash":null,"in_gallery":1},{"id":14,"title":"Krishna Reference Collection — Plate #02","slug":"krishna-ref-plate-2-1786533444758","description":"Imported from Krishna Photography Reference Collection","file_path":"/uploads/photos/krishna-ref-photo-002.jpg","thumbnail_path":"/uploads/photos/krishna-ref-photo-002.jpg","alt_text":"Krishna Reference Collection — Plate #02","category":"Wedding","project_id":null,"location":"Reference Archive","captured_at":null,"tags":null,"featured":0,"published":1,"homepage_visible":0,"template":"portrait","sort_order":14,"created_at":"2026-08-12 11:17:24","updated_at":"2026-08-12 11:17:24","file_hash":"f9b3c9b9c1f39c5a12d02976e120650808965df970a36f675db9297d849a21ad","in_gallery":1},{"id":15,"title":"Krishna Reference Collection — Plate #03","slug":"krishna-ref-plate-3-1786533446341","description":"Imported from Krishna Photography Reference Collection","file_path":"/uploads/photos/krishna-ref-photo-003.jpg","thumbnail_path":"/uploads/photos/krishna-ref-photo-003.jpg","alt_text":"Krishna Reference Collection — Plate #03","category":"Pre-Wedding","project_id":null,"location":"Reference Archive","captured_at":null,"tags":null,"featured":0,"published":1,"homepage_visible":0,"template":"landscape","sort_order":15,"created_at":"2026-08-12 11:17:26","updated_at":"2026-08-12 11:17:26","file_hash":"d7d8fdd0ed2603d8e14b009a12827ed25c8e99354e68431ee2688472965fc7cd","in_gallery":1},{"id":16,"title":"Krishna Reference Collection — Plate #04","slug":"krishna-ref-plate-4-1786533449290","description":"Imported from Krishna Photography Reference Collection","file_path":"/uploads/photos/krishna-ref-photo-004.jpg","thumbnail_path":"/uploads/photos/krishna-ref-photo-004.jpg","alt_text":"Krishna Reference Collection — Plate #04","category":"Portraiture","project_id":null,"location":"Reference Archive","captured_at":null,"tags":null,"featured":0,"published":1,"homepage_visible":0,"template":"portrait","sort_order":16,"created_at":"2026-08-12 11:17:29","updated_at":"2026-08-12 11:17:29","file_hash":"f1af61299ab5b3f97f0fa5021ca8274180c4193fd978c6b76de090deb4ef5ea9","in_gallery":1},{"id":17,"title":"Krishna Reference Collection — Plate #05","slug":"krishna-ref-plate-5-1786533450220","description":"Imported from Krishna Photography Reference Collection","file_path":"/uploads/photos/krishna-ref-photo-005.jpg","thumbnail_path":"/uploads/photos/krishna-ref-photo-005.jpg","alt_text":"Krishna Reference Collection — Plate #05","category":"Editorial","project_id":null,"location":"Reference Archive","captured_at":null,"tags":null,"featured":0,"published":1,"homepage_visible":0,"template":"cinematic","sort_order":17,"created_at":"2026-08-12 11:17:30","updated_at":"2026-08-12 11:17:30","file_hash":"9046cab7416102967c9647fc63a826b4438ecd1da36262ca1b74e95c0aaafdc7","in_gallery":1},{"id":18,"title":"Krishna Reference Collection — Plate #06","slug":"krishna-ref-plate-6-1786533451465","description":"Imported from Krishna Photography Reference Collection","file_path":"/uploads/photos/krishna-ref-photo-006.jpg","thumbnail_path":"/uploads/photos/krishna-ref-photo-006.jpg","alt_text":"Krishna Reference Collection — Plate #06","category":"Ceremony","project_id":null,"location":"Reference Archive","captured_at":null,"tags":null,"featured":0,"published":1,"homepage_visible":0,"template":"landscape","sort_order":18,"created_at":"2026-08-12 11:17:31","updated_at":"2026-08-12 11:17:31","file_hash":"09c271b4e442fc6b86b7aeabb3781f393ee0744436abb1f1d1ac623565d418e1","in_gallery":1},{"id":19,"title":"Krishna Reference Collection — Plate #07","slug":"krishna-ref-plate-7-1786533452037","description":"Imported from Krishna Photography Reference Collection","file_path":"/uploads/photos/krishna-ref-photo-007.jpg","thumbnail_path":"/uploads/photos/krishna-ref-photo-007.jpg","alt_text":"Krishna Reference Collection — Plate #07","category":"Reception","project_id":null,"location":"Reference Archive","captured_at":null,"tags":null,"featured":0,"published":1,"homepage_visible":0,"template":"portrait","sort_order":19,"created_at":"2026-08-12 11:17:32","updated_at":"2026-08-12 11:17:32","file_hash":"e23113a7406efaf389752e8598994acdc4c35a9a2d3b86d16a34bb769389f59d","in_gallery":1},{"id":20,"title":"Krishna Reference Collection — Plate #08","slug":"krishna-ref-plate-8-1786533453094","description":"Imported from Krishna Photography Reference Collection","file_path":"/uploads/photos/krishna-ref-photo-008.jpg","thumbnail_path":"/uploads/photos/krishna-ref-photo-008.jpg","alt_text":"Krishna Reference Collection — Plate #08","category":"Landscape","project_id":null,"location":"Reference Archive","captured_at":null,"tags":null,"featured":0,"published":1,"homepage_visible":0,"template":"portrait","sort_order":20,"created_at":"2026-08-12 11:17:33","updated_at":"2026-08-12 11:17:33","file_hash":"30ce34f6c88f561b3facbf9fc1882c03a1509ca487aba35537f83386e66942f4","in_gallery":1},{"id":21,"title":"Krishna Reference Collection — Plate #09","slug":"krishna-ref-plate-9-1786533454430","description":"Imported from Krishna Photography Reference Collection","file_path":"/uploads/photos/krishna-ref-photo-009.jpg","thumbnail_path":"/uploads/photos/krishna-ref-photo-009.jpg","alt_text":"Krishna Reference Collection — Plate #09","category":"Portraiture","project_id":null,"location":"Reference Archive","captured_at":null,"tags":null,"featured":0,"published":1,"homepage_visible":0,"template":"landscape","sort_order":21,"created_at":"2026-08-12 11:17:34","updated_at":"2026-08-12 11:17:34","file_hash":"47b0fbf95df9e88bc92eff6d3fa699ffec4fa0331475b905805075ec044b0056","in_gallery":1},{"id":22,"title":"Krishna Reference Collection — Plate #10","slug":"krishna-ref-plate-10-1786533455957","description":"Imported from Krishna Photography Reference Collection","file_path":"/uploads/photos/krishna-ref-photo-010.jpg","thumbnail_path":"/uploads/photos/krishna-ref-photo-010.jpg","alt_text":"Krishna Reference Collection — Plate #10","category":"Pre-Wedding","project_id":null,"location":"Reference Archive","captured_at":null,"tags":null,"featured":0,"published":1,"homepage_visible":0,"template":"cinematic","sort_order":22,"created_at":"2026-08-12 11:17:35","updated_at":"2026-08-12 11:17:35","file_hash":"cb49bd7de13d027023381df8187e11029cc258197c8e569a312b0b5911635670","in_gallery":1}];
var STILLHOUSE_STATIC_SERVICES = [{"id":5,"title":"Wedding Stories","slug":"wedding-stories","short_description":"Timeless wedding documentation.","description":"We document weddings as living historical archives — capturing unspoken glances, architectural surroundings, and natural light transitions.","cover_photo":"/uploads/photos/krishna-01-wedding-01.jpg","published":1,"sort_order":1,"created_at":"2026-08-14 10:29:35","updated_at":"2026-08-14 10:29:35"},{"id":6,"title":"Pre-Wedding Editorials","slug":"pre-wedding-editorials","short_description":"Romantic cinematic sessions.","description":"Sensory portraiture sessions held in private estates, high desert landscapes, or European historic centers.","cover_photo":"/uploads/photos/krishna-ref-photo-001.jpg","published":1,"sort_order":2,"created_at":"2026-08-14 10:29:35","updated_at":"2026-08-14 10:29:35"},{"id":7,"title":"Engagement Moments","slug":"engagement-moments","short_description":"Elegant couple storytelling.","description":"Intimate ring exchanges and celebration moments framed by soft dusk light.","cover_photo":"/uploads/photos/krishna-ref-photo-007.jpg","published":1,"sort_order":3,"created_at":"2026-08-14 10:29:35","updated_at":"2026-08-14 10:29:35"},{"id":8,"title":"Portrait Experiences","slug":"portrait-experiences","short_description":"Fine-art portrait photography.","description":"Editorial fashion-style studio portraits crafted with precision lighting.","cover_photo":"/uploads/photos/krishna-04-portrait-01.jpeg","published":1,"sort_order":4,"created_at":"2026-08-14 10:29:35","updated_at":"2026-08-14 10:29:35"},{"id":9,"title":"Newborn Stories","slug":"newborn-stories","short_description":"Gentle newborn memories.","description":"Soft pastel newborn lifestyle sessions captured with clean luxury aesthetics.","cover_photo":"/uploads/photos/krishna-ref-photo-003.jpg","published":1,"sort_order":5,"created_at":"2026-08-14 10:29:35","updated_at":"2026-08-14 10:29:35"},{"id":10,"title":"Maternity Sessions","slug":"maternity-sessions","short_description":"Motherhood beautifully documented.","description":"Fine-art maternity portraits highlighting natural grace and wardrobe styling.","cover_photo":"/uploads/photos/krishna-ref-photo-002.jpg","published":1,"sort_order":6,"created_at":"2026-08-14 10:29:35","updated_at":"2026-08-14 10:29:35"},{"id":11,"title":"Pre-Birthday Celebrations","slug":"pre-birthday-celebrations","short_description":"Playful milestone storytelling.","description":"Child celebration imagery captured in vibrant, emotional setups.","cover_photo":"/uploads/photos/krishna-ref-photo-005.jpg","published":1,"sort_order":7,"created_at":"2026-08-14 10:29:35","updated_at":"2026-08-14 10:29:35"},{"id":12,"title":"Saree Heritage Sessions","slug":"saree-heritage-sessions","short_description":"Traditional elegance captured.","description":"Heritage-inspired portraits honoring cultural traditions and rich textures.","cover_photo":"/uploads/photos/krishna-reception-hero.jpg","published":1,"sort_order":8,"created_at":"2026-08-14 10:29:35","updated_at":"2026-08-14 10:29:35"}];
var STILLHOUSE_STATIC_PROJECTS = [{"id":1,"title":"The Hendricks Estate Celebration","slug":"the-hendricks-estate","description":"A two-day documentary wedding monogram captured across historic Cotswolds gardens, featuring medium format natural light and silver gelatin darkroom proofing.","category":"Wedding","client":"Eleanor & Arthur Hendricks","location":"Cotswolds, UK","project_date":"Autumn 2026","cover_photo":"/uploads/photos/krishna-01-wedding-01.jpg","featured":1,"published":1,"sort_order":1,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-12 07:18:55"},{"id":2,"title":"Sacred Ceremony — Ritual & Light","slug":"sacred-ceremony-ritual","description":"An intimate architectural and ritual photo essay documenting sacred ceremony traditions under warm natural light.","category":"Ceremony","client":"Private Archive","location":"Jaipur, India","project_date":"Spring 2026","cover_photo":"/uploads/photos/krishna-03-candid-01.jpg","featured":1,"published":1,"sort_order":2,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-12 07:18:55"},{"id":3,"title":"High Desert Shadow Monograph","slug":"high-desert-shadow","description":"Minimal portraiture and architectural shadow studies captured in the stark high desert sunlight of Marfa.","category":"Editorial","client":"Vance Monograph Series","location":"Marfa, Texas","project_date":"Summer 2026","cover_photo":"/uploads/photos/krishna-editorial-01.jpg","featured":1,"published":1,"sort_order":3,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-12 07:18:55"},{"id":4,"title":"Amalfi Sunset Celebration","slug":"amalfi-sunset-celebration","description":"Post-wedding photographic story documenting sunset light along the cliffs of Amalfi.","category":"Post-Wedding","client":"Clara & Thomas Sterling","location":"Amalfi Coast, Italy","project_date":"Summer 2026","cover_photo":"/uploads/photos/krishna-02-wedding-02.jpg","featured":1,"published":1,"sort_order":4,"created_at":"2026-08-12 07:18:55","updated_at":"2026-08-12 07:18:55"}];
var STILLHOUSE_STATIC_VIDEOS = [];
var STILLHOUSE_STATIC_TESTIMONIALS = [{"id":1,"client_name":"Eleanor & Arthur Hendricks","event_type":"Estate Wedding Commission","quote":"Stillhouse moved like ghost quiet through our wedding. The images aren't poses — they are living memories frozen in silver gelatin.","location":"Cotswolds, UK","featured":1,"sort_order":1,"created_at":"2026-08-12 07:18:55"},{"id":2,"client_name":"Julian Vance & Co.","event_type":"Editorial Campaign","quote":"The spatial precision and medium format shadow depth produced for our architectural monograph exceeded every editorial standard.","location":"London & Paris","featured":1,"sort_order":2,"created_at":"2026-08-12 07:18:55"},{"id":3,"client_name":"Clara & Thomas Sterling","event_type":"Destination Celebration","quote":"Looking through our archive album feels like stepping back onto the Amalfi cliffs. The light treatment is incomparable.","location":"Amalfi Coast, Italy","featured":1,"sort_order":3,"created_at":"2026-08-12 07:18:55"}];
var STILLHOUSE_STATIC_SIGNATURE = [{"id":1,"title":"The Amalfi Elegance","category":"WEDDINGS","description":"An intimate cliffside celebration overlooking the Tyrrhenian Sea, captured in soft Mediterranean light and timeless film tones.","image_path":"/uploads/photos/krishna-ref-photo-007.jpg","location":"Positano, Italy","featured":1,"published":1,"sort_order":1,"created_at":"2026-08-14 05:28:22","updated_at":"2026-08-14 05:28:22"},{"id":2,"title":"Château de Chantilly","category":"DESTINATION STORIES","description":"A grand royal estate romance framed by classical French architecture, reflective grand canals, and dusk champagne glow.","image_path":"/uploads/photos/krishna-ref-photo-008.jpg","location":"Chantilly, France","featured":1,"published":1,"sort_order":2,"created_at":"2026-08-14 05:28:22","updated_at":"2026-08-14 05:28:22"},{"id":3,"title":"Kyoto Sanctuary","category":"EDITORIAL PORTRAITS","description":"Quiet morning ceremony studies tucked within bamboo groves and historic wooden shrines in the ancient capital.","image_path":"/uploads/photos/krishna-ref-photo-009.jpg","location":"Kyoto, Japan","featured":1,"published":1,"sort_order":3,"created_at":"2026-08-14 05:28:22","updated_at":"2026-08-14 05:28:22"},{"id":4,"title":"Highland Reverie","category":"ENGAGEMENTS","description":"Atmospheric mist and dramatic mountain crests setting the scene for an editorial pre-wedding journey.","image_path":"/uploads/photos/krishna-ref-photo-010.jpg","location":"Isle of Skye, Scotland","featured":1,"published":1,"sort_order":4,"created_at":"2026-08-14 05:28:22","updated_at":"2026-08-14 05:28:22"},{"id":5,"title":"Santorini Twilight","category":"PRE-WEDDINGS","description":"Sculptural white marble terraces bathed in golden hour warmth, reflecting volcanic coastlines.","image_path":"/uploads/photos/krishna-ref-photo-011.jpg","location":"Oia, Greece","featured":1,"published":1,"sort_order":5,"created_at":"2026-08-14 05:28:22","updated_at":"2026-08-14 05:28:22"},{"id":6,"title":"Tuscan Sunsets","category":"WEDDING FILMS","description":"Rolling cypress-lined hills and centuries-old vineyards providing an ethereal backdrop for fine-art videography.","image_path":"/uploads/photos/krishna-ref-photo-012.jpg","location":"Val d’Orcia, Italy","featured":1,"published":1,"sort_order":6,"created_at":"2026-08-14 05:28:22","updated_at":"2026-08-14 05:28:22"}];

function fetchApiWithFallback(endpoint, defaultFallback){
    var staticMap = {
      '/api/photos': typeof STILLHOUSE_STATIC_PHOTOS !== 'undefined' ? STILLHOUSE_STATIC_PHOTOS : null,
      '/api/services': typeof STILLHOUSE_STATIC_SERVICES !== 'undefined' ? STILLHOUSE_STATIC_SERVICES : null,
      '/api/projects': typeof STILLHOUSE_STATIC_PROJECTS !== 'undefined' ? STILLHOUSE_STATIC_PROJECTS : null,
      '/api/videos': typeof STILLHOUSE_STATIC_VIDEOS !== 'undefined' ? STILLHOUSE_STATIC_VIDEOS : null,
      '/api/testimonials': typeof STILLHOUSE_STATIC_TESTIMONIALS !== 'undefined' ? STILLHOUSE_STATIC_TESTIMONIALS : null
    };

    return fetch(endpoint)
      .then(function(r){
        if(!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .catch(function(){
        return fetch(endpoint + '.json')
          .then(function(r){ return r.json(); })
          .catch(function(){
            return staticMap[endpoint] || defaultFallback || [];
          });
      });
  }

  /* ---------------- Hydrate All Sections (STRICT ZERO DUPLICATES) ---------------- */
  function hydrateAllSectionsNoDuplicates(){
    fetchApiWithFallback('/api/photos', [])
      .then(function(photos){
        if(!photos || photos.length === 0) return;

        usedMediaIds.clear();

        // 1. Hero Image (Unique #1)
        var heroPhoto = getUniquePhoto(photos, function(p){ return p.file_path.includes('hero-01'); });
        if(heroPhoto){
          var hImg = document.getElementById('heroImg');
          if(hImg) hImg.src = heroPhoto.file_path;
        }

        // 2. Hero Mid Plate (Unique #2)
        var midPhoto = getUniquePhoto(photos, function(p){ return p.category === 'Wedding'; });
        if(midPhoto){
          var mImg = document.getElementById('heroMidImg');
          if(mImg) mImg.src = midPhoto.file_path;
        }

        // 3. Render Selected Work (12-Column Editorial Grid, Unique #3 to #8)
        renderWorkEditorialGrid(photos);

        // Concurrently fetch Services, Projects, Videos before rendering Visual Archive
        Promise.all([
          fetchApiWithFallback('/api/services', []),
          fetchApiWithFallback('/api/projects', []),
          fetchApiWithFallback('/api/videos', [])
        ]).then(function(results){
          var services = results[0];
          var projects = results[1];
          var videos = results[2];

          // 4. Hydrate 8 3D Floating Service Cards Showcase
          var sGrid = document.getElementById('servicesGrid');
          if(sGrid){
            var default3DServices = [
              { id: 1, title: 'Wedding Stories', subtitle: 'Timeless celebrations documented with emotion, elegance, and cinematic artistry.', image_path: '/uploads/photos/krishna-01-wedding-01.jpg', tag: '01 — WEDDING ARCHIVE', cta: 'Explore Wedding Stories' },
              { id: 2, title: 'Pre Weddings', subtitle: 'Romantic editorial sessions designed to tell your story before the celebration begins.', image_path: '/uploads/photos/krishna-ref-photo-008.jpg', tag: '02 — PRE-WEDDING', cta: 'View Pre-Wedding Gallery' },
              { id: 3, title: 'Engagements', subtitle: 'Beautiful beginnings captured with authenticity, connection, and style.', image_path: '/uploads/photos/krishna-ref-photo-007.jpg', tag: '03 — ENGAGEMENTS', cta: 'See Engagement Moments' },
              { id: 4, title: 'Portraits', subtitle: 'Refined portrait experiences revealing confidence, personality, and character.', image_path: '/uploads/photos/krishna-04-portrait-01.jpeg', tag: '04 — FINE ART PORTRAITURE', cta: 'View Portrait Collection' },
              { id: 5, title: 'Newborn Baby', subtitle: 'Gentle storytelling preserving the earliest memories of your growing family.', image_path: '/uploads/photos/krishna-ref-photo-003.jpg', tag: '05 — NEWBORN ARCHIVE', cta: 'See Baby Gallery' },
              { id: 6, title: 'Maternity', subtitle: 'Elegant motherhood portraits celebrating anticipation, beauty, and connection.', image_path: '/uploads/photos/krishna-ref-photo-002.jpg', tag: '06 — MATERNITY', cta: 'View Maternity Stories' },
              { id: 7, title: 'Pre Birthday', subtitle: 'Playful milestone sessions capturing joy, curiosity, and childhood wonder.', image_path: '/uploads/photos/krishna-ref-photo-005.jpg', tag: '07 — MILESTONES', cta: 'See Birthday Collection' },
              { id: 8, title: 'Saree Ceremony', subtitle: 'Traditional moments documented with timeless cultural elegance.', image_path: '/uploads/photos/krishna-reception-hero.jpg', tag: '08 — HERITAGE & CULTURE', cta: 'View Ceremony Gallery' }
            ];

            var list = (services && services.length > 0) ? services : default3DServices;
            sGrid.className = 'services-3d-grid';
            sGrid.innerHTML = list.map(function(s, idx){
              var def = default3DServices[idx % default3DServices.length];
              var tag = s.tag || def.tag;
              var img = s.image_path || s.cover_photo || def.image_path;
              var subtitle = s.subtitle || def.subtitle;
              var title = s.title || def.title;
              var cta = s.cta || def.cta;

              return '<div class="service-3d-card scene" data-reveal>' +
                '<div class="service-3d-media"><img src="' + img + '" alt="' + title + '" /></div>' +
                '<div class="service-3d-vignette"></div>' +
                '<div class="service-3d-content">' +
                  '<span class="mono" style="font-size:10.5px;letter-spacing:0.22em;color:var(--gold-soft);margin-bottom:8px;display:block;">' + tag + '</span>' +
                  '<h3 class="service-3d-title">' + title + '</h3>' +
                  '<p class="service-3d-subtitle">' + subtitle + '</p>' +
                  '<a href="#contact" class="liquid-button liquid-button-light sheen magnetic" style="font-size:10px;padding:8px 18px;">' + cta + ' &rarr;</a>' +
                '</div>' +
              '</div>';
            }).join('');

            /* Bind 3D Tilt for Service Cards */
            document.querySelectorAll('.service-3d-card').forEach(function(card){
              card.addEventListener('mousemove', function(e){
                var rect = card.getBoundingClientRect();
                var x = e.clientX - rect.left - (rect.width / 2);
                var y = e.clientY - rect.top - (rect.height / 2);
                var rotateX = (-y / rect.height) * 12;
                var rotateY = (x / rect.width) * 12;
                if(typeof gsap !== 'undefined'){
                  gsap.to(card, {
                    rotationX: rotateX,
                    rotationY: rotateY,
                    scale: 1.02,
                    duration: 0.4,
                    ease: 'power2.out',
                    transformPerspective: 1000
                  });
                }
              });
              card.addEventListener('mouseleave', function(){
                if(typeof gsap !== 'undefined'){
                  gsap.to(card, {
                    rotationX: 0,
                    rotationY: 0,
                    scale: 1,
                    duration: 0.6,
                    ease: 'power2.out'
                  });
                }
              });
            });
          }

          // 5. Hydrate Projects
          var pGrid = document.getElementById('projectsGrid');
          if(pGrid && projects && projects.length > 0){
            pGrid.innerHTML = projects.map(function(p){
              var pPhoto = getUniquePhoto(photos) || { file_path: p.cover_photo };
              return '<div class="admin-card" style="margin-bottom:0;background:var(--ivory);padding:24px;" data-reveal>' +
                '<div class="frame landscape tilt clip" style="aspect-ratio:16/10;margin-bottom:20px;"><div class="frame-inner"><img src="' + pPhoto.file_path + '" alt="' + p.title + '" style="width:100%;height:100%;object-fit:cover;" /></div></div>' +
                '<div class="mono" style="font-size:11px;color:var(--clay);">' + (p.category || 'WEDDING') + ' &mdash; ' + (p.location || 'COTSWOLDS') + '</div>' +
                '<h3 class="serif" style="font-size:24px;margin:8px 0;">' + p.title + '</h3>' +
                '<p style="font-size:14px;color:var(--stone);line-height:1.6;margin-bottom:20px;">' + (p.description || '').substring(0, 110) + '...</p>' +
                '<a href="#contact" class="liquid-button liquid-button-dark sheen magnetic">View Story &rarr;</a>' +
              '</div>';
            }).join('');
          }

          // 6. Hydrate Films
          var fGrid = document.getElementById('filmsGrid');
          if(fGrid){
            var list = (videos && videos.length > 0) ? videos : [
              { title: 'The Cotswolds Estate Ceremony — Film Monograph', duration: '04:12', poster_path: '/uploads/photos/krishna-01-wedding-01.jpg', category: 'Wedding Film' },
              { title: 'Amalfi Coast Sunset Reel', duration: '02:45', poster_path: '/uploads/photos/krishna-02-wedding-02.jpg', category: 'Post-Wedding Film' }
            ];
            fGrid.innerHTML = list.map(function(v){
              return '<div class="cinema-poster-card" data-reveal>' +
                '<div style="position:relative;aspect-ratio:16/9;overflow:hidden;">' +
                  '<img src="' + (v.poster_path || '/uploads/photos/krishna-ref-photo-007.jpg') + '" alt="' + v.title + '" style="width:100%;height:100%;object-fit:cover;filter:brightness(0.7) contrast(1.1);" />' +
                  '<div class="cinema-play-btn" onclick="alert(\'Playing film: ' + v.title.replace(/'/g, "\\'") + '\')">▶</div>' +
                  '<span class="mono" style="position:absolute;top:16px;left:16px;background:rgba(0,0,0,0.7);color:var(--gold-soft);font-size:10px;letter-spacing:0.2em;padding:4px 10px;border-radius:2px;">' + (v.category || 'FEATURE FILM') + ' &bull; ' + (v.duration || '04:15') + '</span>' +
                '</div>' +
                '<div style="padding:28px 24px;background:#1a1815;">' +
                  '<h3 class="serif" style="font-size:24px;margin-bottom:8px;color:var(--bone);letter-spacing:0.02em;">' + v.title + '</h3>' +
                  '<p style="font-size:13.5px;color:rgba(243,239,230,0.7);line-height:1.6;margin-bottom:20px;">' + (v.description || 'A 16mm & medium format documentary motion story.') + '</p>' +
                  '<button class="liquid-button liquid-button-light sheen magnetic" style="font-size:10px;padding:8px 18px;" onclick="alert(\'Playing film: ' + v.title.replace(/'/g, "\\'") + '\')">Watch Trailer &rarr;</button>' +
                '</div>' +
              '</div>';
            }).join('');
          }

          // 7. Render Visual Archive (All remaining unused photos, IDs 13-23)
          renderArchiveEditorialGrid(photos);

          // 8. Assign The Last Frame (Unique conclusion photo)
          var lastPhoto = getUniquePhoto(photos);
          if(lastPhoto){
            var lfImg = document.getElementById('lastFrameImg');
            if(lfImg) lfImg.src = lastPhoto.file_path;
          }

          // 9. Hydrate Testimonials
          hydrateTestimonialsSection();

          bindDynamicAnimations();
          if(typeof ScrollTrigger !== 'undefined'){
            ScrollTrigger.refresh();
          }
        });
      }).catch(function(e){ console.error(e); });
  }

  /* ---------------- 12-Column High-Conversion Editorial Grid Renderer ---------------- */
  function renderWorkEditorialGrid(photos){
    var grid = document.getElementById('workEditorialGrid');
    if(!grid) return;

    var gridItems = [];
    var colSpans = [8, 4, 12, 6, 6, 4, 8, 12];

    for(var i=0; i<6; i++){
      var photo = getUniquePhoto(photos);
      if(!photo) break;

      var span = colSpans[i % colSpans.length];
      var aspect = span === 12 ? '21/9' : span === 8 ? '16/10' : '4/5';
      var storyText = photo.description || (
        i === 0 ? "A golden-hour editorial session captured along the cliffs of Positano, blending soft Mediterranean light with timeless romance." :
        i === 1 ? "An intimate midsummer ceremony at Lake Como, framed by classical Italian villa architecture and dusk reflection." :
        i === 2 ? "Quiet morning portrait studies tucked within bamboo groves and historic wooden shrines in the ancient capital." :
        i === 3 ? "Windswept cliffs and low-hanging cloudscapes along the Scottish coast during dusk." :
        i === 4 ? "Sculptural white marble terraces bathed in golden hour warmth, reflecting volcanic Aegean coastlines." :
        "Rolling cypress-lined hills and centuries-old vineyards providing an ethereal backdrop for fine-art videography."
      );

      var locationTag = photo.location || (i === 0 ? 'POSITANO, ITALY' : i === 1 ? 'LAKE COMO, ITALY' : i === 2 ? 'KYOTO, JAPAN' : i === 3 ? 'ISLE OF SKYE, SCOTLAND' : 'SANTORINI, GREECE');

      gridItems.push(
        '<div class="work-grid-item scene" style="grid-column: span ' + span + ';background:var(--ivory);border:1px solid var(--line);border-radius:4px;padding:24px;margin-bottom:12px;" data-cat="' + (photo.category || 'All') + '" data-reveal>' +
          '<div class="frame landscape tilt clip" style="aspect-ratio:' + aspect + ';margin-bottom:20px;">' +
            '<div class="frame-inner" onclick="window.openLightbox(\'' + photo.file_path + '\', \'' + photo.title.replace(/'/g, "\\'") + '\', \'' + locationTag.replace(/'/g, "\\'") + '\')">' +
              '<img src="' + photo.file_path + '" alt="' + photo.title + '" style="width:100%;height:100%;object-fit:cover;" />' +
              '<div class="fcap"><span class="t">' + photo.title + '</span><span class="n mono">' + locationTag + '</span></div>' +
            '</div>' +
          '</div>' +
          '<div style="margin-bottom:16px;">' +
            '<span class="mono" style="font-size:11px;letter-spacing:0.2em;color:var(--moss);text-transform:uppercase;">' + (photo.category || 'WEDDING MONOGRAPH') + ' &bull; ' + locationTag + ' &bull; 2026</span>' +
            '<h3 class="serif" style="font-size:26px;margin:8px 0 10px 0;color:var(--ink);">' + photo.title + '</h3>' +
            '<p style="font-size:14.5px;color:var(--stone);line-height:1.6;margin-bottom:16px;">' + storyText + '</p>' +
          '</div>' +
          /* Phase 2 Value Metrics */
          '<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(140px, 1fr));gap:12px;background:var(--bone);padding:14px 18px;border-radius:4px;border:1px solid var(--line);margin-bottom:20px;" class="mono">' +
            '<div><span style="font-size:9.5px;color:var(--stone);display:block;">COVERAGE</span><strong style="font-size:11.5px;color:var(--ink);">3 Full Days</strong></div>' +
            '<div><span style="font-size:9.5px;color:var(--stone);display:block;">DELIVERABLES</span><strong style="font-size:11.5px;color:var(--ink);">Photo + Film</strong></div>' +
            '<div><span style="font-size:9.5px;color:var(--stone);display:block;">GALLERY</span><strong style="font-size:11.5px;color:var(--ink);">850+ Edited Frames</strong></div>' +
          '</div>' +
          /* Phase 8 Proposal Trigger */
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<span class="mono" style="font-size:10.5px;color:var(--stone);letter-spacing:0.16em;">INSPIRED BY THIS STORY?</span>' +
            '<a href="#contact" class="liquid-button sheen magnetic" style="font-size:10px;padding:8px 18px;">Request Proposal &rarr;</a>' +
          '</div>' +
        '</div>'
      );
    }

    grid.innerHTML = gridItems.join('');

    // Filter Buttons logic
    document.querySelectorAll('#workCategoryFilters button').forEach(function(btn){
      btn.addEventListener('click', function(){
        document.querySelectorAll('#workCategoryFilters button').forEach(function(b){ b.classList.remove('active'); });
        btn.classList.add('active');
        var cat = btn.getAttribute('data-cat');
        document.querySelectorAll('#workEditorialGrid .work-grid-item').forEach(function(item){
          var itemCat = item.getAttribute('data-cat');
          if(cat === 'all' || itemCat === cat){
            item.style.display = 'block';
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }

  /* ---------------- New Major Section: THE VISUAL ARCHIVE Renderer ---------------- */
  function renderArchiveEditorialGrid(photos){
    var grid = document.getElementById('archiveEditorialGrid');
    if(!grid) return;

    var unusedPhotos = photos.filter(function(p){
      return (p.published === undefined || p.published === 1) &&
             (p.in_gallery === undefined || p.in_gallery === 1) &&
             !usedMediaIds.has(p.id) &&
             !usedMediaIds.has(p.file_path);
    });

    if(unusedPhotos.length === 0){
      if(grid.parentElement) grid.parentElement.style.display = 'none';
      return;
    } else {
      if(grid.parentElement) grid.parentElement.style.display = 'block';
    }

    var colSpans = [6, 6, 12, 4, 8, 12];
    var archiveItems = unusedPhotos.map(function(photo, idx){
      usedMediaIds.add(photo.id);
      usedMediaIds.add(photo.file_path);

      var span = colSpans[idx % colSpans.length];
      var aspect = span === 12 ? '21/9' : span === 8 ? '16/10' : '4/5';

      return '<div class="archive-grid-item scene" style="grid-column: span ' + span + ';background:var(--ivory);border:1px solid var(--line);border-radius:4px;padding:24px;margin-bottom:12px;" data-cat="' + (photo.category || 'All') + '" data-reveal>' +
        '<div class="frame landscape tilt clip" style="aspect-ratio:' + aspect + ';margin-bottom:16px;">' +
          '<div class="frame-inner" onclick="window.openLightbox(\'' + photo.file_path + '\', \'' + photo.title.replace(/'/g, "\\'") + '\', \'' + (photo.location || '') + '\')">' +
            '<img src="' + photo.file_path + '" alt="' + photo.title + '" style="width:100%;height:100%;object-fit:cover;" />' +
            '<div class="fcap"><span class="t">' + photo.title + '</span><span class="n mono">ARCHIVAL PLATE #' + (idx+1) + ' &bull; 2026</span></div>' +
          '</div>' +
        '</div>' +
        '<span class="archive-serial-stamp">PLATE NO. 0' + (idx+1) + ' / 2026</span>' +
        '<h4 class="serif" style="font-size:20px;margin:8px 0;color:var(--ink);">' + photo.title + '</h4>' +
        '<p class="mono" style="font-size:11px;color:var(--stone);margin:0;">SILVER GELATIN PROOF &bull; ' + (photo.category || 'FINE ART') + '</p>' +
      '</div>';
    });

    grid.innerHTML = archiveItems.join('');

    // Filter Buttons logic for Visual Archive
    document.querySelectorAll('#archiveCategoryFilters button').forEach(function(btn){
      btn.addEventListener('click', function(){
        document.querySelectorAll('#archiveCategoryFilters button').forEach(function(b){ b.classList.remove('active'); });
        btn.classList.add('active');
        var cat = btn.getAttribute('data-cat');
        document.querySelectorAll('#archiveEditorialGrid .archive-grid-item').forEach(function(item){
          var itemCat = item.getAttribute('data-cat');
          if(cat === 'all' || itemCat === cat){
            item.style.display = 'block';
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }

  /* ---------------- Services Section Hydration ---------------- */
  function hydrateServicesSection(photos){
    var grid = document.getElementById('servicesGrid');
    if(!grid) return;

    fetch('/api/services')
      .then(function(r){ return r.json(); })
      .then(function(services){
        if(!services || services.length === 0) return;

        grid.innerHTML = services.map(function(s, idx){
          var sPhoto = getUniquePhoto(photos) || { file_path: s.cover_photo };
          var isEven = idx % 2 === 0;

          return '<div style="display:grid;grid-template-columns:' + (isEven ? '1.1fr 1fr' : '1fr 1.1fr') + ';gap:60px;align-items:center;" data-reveal>' +
            (isEven ? 
              '<div>' +
                '<div class="frame portrait tilt clip" style="height:52vh;min-height:360px;">' +
                  '<div class="frame-inner"><img src="' + sPhoto.file_path + '" alt="' + s.title + '" style="width:100%;height:100%;object-fit:cover;" /></div>' +
                '</div>' +
              '</div>' : '') +
            '<div>' +
              '<span class="mono" style="font-size:11px;color:var(--clay);">SERVICE 0' + (idx+1) + '</span>' +
              '<h3 class="serif" style="font-size:36px;margin:12px 0;">' + s.title + '</h3>' +
              '<p style="font-size:16px;line-height:1.7;color:var(--ink-soft);margin-bottom:24px;">' + (s.description || s.short_description) + '</p>' +
              '<div style="border-top:1px solid var(--line);padding-top:16px;margin-bottom:28px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;" class="mono">' +
                '<div><span style="font-size:9px;color:var(--stone);">01 PREPARATION</span><div style="font-size:12px;margin-top:4px;">Consultation</div></div>' +
                '<div><span style="font-size:9px;color:var(--stone);">02 CAPTURE</span><div style="font-size:12px;margin-top:4px;">Medium Format</div></div>' +
                '<div><span style="font-size:9px;color:var(--stone);">03 DELIVERY</span><div style="font-size:12px;margin-top:4px;">Silver Gelatin</div></div>' +
              '</div>' +
              '<a href="#contact" class="liquid-button sheen magnetic">Inquire for ' + s.title + ' &rarr;</a>' +
            '</div>' +
            (!isEven ? 
              '<div>' +
                '<div class="frame portrait tilt clip" style="height:52vh;min-height:360px;">' +
                  '<div class="frame-inner"><img src="' + sPhoto.file_path + '" alt="' + s.title + '" style="width:100%;height:100%;object-fit:cover;" /></div>' +
                '</div>' +
              '</div>' : '') +
          '</div>';
        }).join('');

        bindDynamicAnimations();
      });
  }

  /* ---------------- Projects Section Hydration ---------------- */
  function hydrateProjectsSection(photos){
    var grid = document.getElementById('projectsGrid');
    if(!grid) return;

    fetch('/api/projects')
      .then(function(r){ return r.json(); })
      .then(function(projects){
        if(!projects || projects.length === 0) return;

        grid.innerHTML = projects.map(function(p){
          var pPhoto = getUniquePhoto(photos) || { file_path: p.cover_photo };

          return '<div class="admin-card" style="margin-bottom:0;background:var(--ivory);padding:24px;" data-reveal>' +
            '<div class="frame landscape tilt clip" style="aspect-ratio:16/10;margin-bottom:20px;">' +
              '<div class="frame-inner">' +
                '<img src="' + pPhoto.file_path + '" alt="' + p.title + '" style="width:100%;height:100%;object-fit:cover;" />' +
              '</div>' +
            '</div>' +
            '<div class="mono" style="font-size:11px;color:var(--clay);">' + (p.category || 'WEDDING') + ' &mdash; ' + (p.location || 'COTSWOLDS') + '</div>' +
            '<h3 class="serif" style="font-size:24px;margin:8px 0;">' + p.title + '</h3>' +
            '<p style="font-size:14px;color:var(--stone);line-height:1.6;margin-bottom:20px;">' + (p.description || '').substring(0, 110) + '...</p>' +
            '<a href="#contact" class="liquid-button liquid-button-dark sheen magnetic">View Story &rarr;</a>' +
          '</div>';
        }).join('');

        bindDynamicAnimations();
      });
  }

  /* ---------------- Films Section Hydration ---------------- */
  function hydrateFilmsSection(){
    var grid = document.getElementById('filmsGrid');
    if(!grid) return;

    fetch('/api/videos')
      .then(function(r){ return r.json(); })
      .then(function(videos){
        var list = (videos && videos.length > 0) ? videos : [
          { title: 'The Cotswolds Estate Ceremony — Film Monograph', duration: '04:12', poster_path: '/uploads/photos/krishna-01-wedding-01.jpg', category: 'Wedding Film' },
          { title: 'Amalfi Coast Sunset Reel', duration: '02:45', poster_path: '/uploads/photos/krishna-02-wedding-02.jpg', category: 'Post-Wedding Film' }
        ];

        grid.innerHTML = list.map(function(v){
          return '<div class="admin-card" style="margin-bottom:0;background:rgba(251,249,244,0.06);border-color:rgba(251,249,244,0.14);color:var(--ivory);padding:24px;" data-reveal>' +
            '<div class="frame landscape tilt clip" style="aspect-ratio:16/9;margin-bottom:20px;">' +
              '<div class="frame-inner">' +
                '<img src="' + (v.poster_path || '/uploads/photos/krishna-01-wedding-01.jpg') + '" alt="' + v.title + '" style="width:100%;height:100%;object-fit:cover;" />' +
                '<div style="position:absolute;inset:0;background:rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;">' +
                  '<div style="width:60px;height:60px;border-radius:50%;background:rgba(251,249,244,0.85);color:var(--ink);display:flex;align-items:center;justify-content:center;font-size:20px;padding-left:4px;">▶</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="mono" style="font-size:11px;color:var(--stone-light);">' + (v.category || 'MOTION') + ' &mdash; ' + (v.duration || '03:30') + '</div>' +
            '<h3 class="serif" style="font-size:22px;margin:8px 0;color:var(--ivory);">' + v.title + '</h3>' +
            '<button class="liquid-button liquid-button-light sheen magnetic" style="margin-top:12px;" onclick="alert(\'Playing film: ' + v.title.replace(/'/g, "\\'") + '\')">Play Motion Film &rarr;</button>' +
          '</div>';
        }).join('');

        bindDynamicAnimations();
      });
  }

  /* ---------------- Testimonials Hydration ---------------- */
  function hydrateTestimonialsSection(){
    var grid = document.getElementById('testimonialsGrid');
    if(!grid) return;

    fetch('/api/testimonials')
      .then(function(r){ return r.json(); })
      .then(function(items){
        if(items && items.length > 0){
          grid.innerHTML = items.map(function(t){
            return '<div class="admin-card" style="margin-bottom:0;background:var(--ivory);" data-reveal>' +
              '<p class="serif" style="font-size:17px;line-height:1.65;margin-bottom:20px;color:var(--ink-soft);">&ldquo;' + t.quote + '&rdquo;</p>' +
              '<div>' +
                '<div style="font-weight:600;font-size:14px;color:var(--ink);">' + t.client_name + '</div>' +
                '<div class="mono" style="font-size:11px;color:var(--stone);margin-top:4px;">' + t.event_type + ' &mdash; ' + t.location + '</div>' +
              '</div>' +
            '</div>';
          }).join('');

          bindDynamicAnimations();
        }
      });
  }

  /* ---------------- Magnetic Liquid-Glass Buttons Tracking ---------------- */
  function initMagneticLiquidButtons(){
    if(typeof gsap === 'undefined' || reduceMotion) return;

    var buttons = document.querySelectorAll('.magnetic, .liquid-button, .nav-cta, .cta-pill');
    buttons.forEach(function(btn){
      var xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power2.out' });
      var yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power2.out' });

      btn.addEventListener('mousemove', function(e){
        var rect = btn.getBoundingClientRect();
        var cx = rect.left + rect.width / 2;
        var cy = rect.top + rect.height / 2;
        var dx = (e.clientX - cx) * 0.3;
        var dy = (e.clientY - cy) * 0.3;
        xTo(dx);
        yTo(dy);
      });

      btn.addEventListener('mouseleave', function(){
        xTo(0);
        yTo(0);
      });
    });
  }

  /* ---------------- Hero Entrance Animation ---------------- */
  function animateHeroEntrance(){
    if(typeof gsap === 'undefined') return;
    var tl = gsap.timeline();
    tl.to('#heroMedia img', { scale: 1.0, duration: 1.8, ease: 'power3.out' })
      .to('#heroMid', { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }, '-=1.2')
      .to('#heroEyebrow', { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, '-=0.9')
      .to('#heroTitle .it', { y: '0%', duration: 1.0, stagger: 0.15, ease: 'power3.out' }, '-=0.7')
      .to('#heroTitle .up', { y: '0%', duration: 1.0, ease: 'power3.out' }, '-=0.8')
      .to('#heroSub', { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, '-=0.6');
  }

  /* ---------------- Pinned Camera Exhibition Stage ---------------- */
  function initPinnedCameraExhibition(){
    if(typeof gsap === 'undefined' || reduceMotion) return;

    var pinnedSection = document.getElementById('pinnedExhibition');
    if(!pinnedSection) return;

    var l1 = document.getElementById('pinLayer1');
    var l2 = document.getElementById('pinLayer2');
    var l3 = document.getElementById('pinLayer3');
    var l4 = document.getElementById('pinLayer4');
    var titleObj = document.getElementById('pinnedTitleObj');

    var tl = gsap.timeline({
      scrollTrigger: {
        id: 'pinnedCollageTrigger',
        trigger: pinnedSection,
        start: 'top top',
        end: 'bottom bottom',
        pin: '.pinned-viewport',
        scrub: 1.2,
        anticipatePin: 1
      }
    });

    tl.fromTo(titleObj, { scale: 0.85, opacity: 0, filter: 'blur(12px)' }, { scale: 1.0, opacity: 1, filter: 'blur(0px)', duration: 1 })
      .fromTo(l1, { x: -140, y: 80, rotate: -8, opacity: 0 }, { x: 0, y: 0, rotate: -3, opacity: 1, duration: 1 }, '-=0.8')
      .fromTo(l2, { x: 140, y: -60, rotate: 6, opacity: 0 }, { x: 0, y: 0, rotate: 2, opacity: 1, duration: 1 }, '-=0.8')
      .fromTo(l3, { y: 200, scale: 0.8, opacity: 0 }, { y: 0, scale: 1.0, opacity: 1, duration: 1 })
      .fromTo(l4, { y: -160, x: -40, opacity: 0 }, { y: 0, x: 0, opacity: 1, duration: 1 }, '-=0.8')
      .to(titleObj, { y: -40, scale: 1.08, duration: 1 }, '-=1')
      .to(l1, { x: -60, y: -40, rotate: -6, scale: 1.05, duration: 1 })
      .to(l2, { x: 40, y: 30, rotate: 4, scale: 1.05, duration: 1 }, '-=1');
  }

  /* ---------------- Bind Scroll Reveals & Parallax ---------------- */
  function bindDynamicAnimations(){
    if(typeof gsap === 'undefined' || reduceMotion) return;

    gsap.to('#heroMedia img', {
      y: '18%',
      ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    var reveals = document.querySelectorAll('[data-reveal]');
    reveals.forEach(function(el){
      gsap.fromTo(el,
        { opacity: 0, y: 42, clipPath: 'inset(0 0 100% 0)' },
        {
          opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' }
        }
      );
    });

    var parallaxImgs = document.querySelectorAll('.frame img, .featured-story-media img');
    parallaxImgs.forEach(function(img){
      gsap.to(img, {
        y: '12%',
        ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    bind3DTiltEffects();
    animateStudioCounters();
    initTypographyMotionSystem();
  }

  /* ---------------- ADVANCED TYPOGRAPHY MOTION SYSTEM ---------------- */
  function initTypographyMotionSystem(){
    if(typeof gsap === 'undefined' || reduceMotion) return;

    // 1. 3D Depth Titles Reveal (Projects & Hero)
    document.querySelectorAll('.title-depth-3d').forEach(function(el){
      gsap.fromTo(el,
        { opacity: 0, scale: 0.85, z: -200, filter: 'blur(12px)' },
        {
          opacity: 1, scale: 1.0, z: 0, filter: 'blur(0px)', duration: 1.4, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' }
        }
      );
    });

    // 2. Cinema Typewriter Effect (Films & Director Notes)
    document.querySelectorAll('.typewriter-text').forEach(function(el){
      var fullText = el.getAttribute('data-full-text') || el.textContent;
      el.setAttribute('data-full-text', fullText);
      
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        onEnter: function(){
          el.textContent = '';
          var idx = 0;
          var timer = setInterval(function(){
            if(idx < fullText.length){
              el.textContent += fullText.charAt(idx);
              idx++;
            } else {
              clearInterval(timer);
            }
          }, 35);
        }
      });
    });

    // 3. Staggered Word Reveal (Services & Studio)
    document.querySelectorAll('.word-reveal-text, .sec-title').forEach(function(el){
      if(el.getAttribute('data-typo-split') === 'true') return;
      el.setAttribute('data-typo-split', 'true');
      var words = el.textContent.trim().split(' ');
      el.innerHTML = words.map(function(w){
        return '<span style="display:inline-block;opacity:0;transform:translateY(24px);filter:blur(6px);" class="w-item">' + w + '&nbsp;</span>';
      }).join('');

      gsap.to(el.querySelectorAll('.w-item'), {
        opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, stagger: 0.05, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });

    // 4. Character-by-Character Reveal (Hero & Highlights)
    document.querySelectorAll('.char-reveal-text').forEach(function(el){
      if(el.getAttribute('data-char-split') === 'true') return;
      el.setAttribute('data-char-split', 'true');
      var chars = el.textContent.trim().split('');
      el.innerHTML = chars.map(function(c){
        return '<span style="display:inline-block;opacity:0;transform:translateY(18px);" class="c-item">' + (c === ' ' ? '&nbsp;' : c) + '</span>';
      }).join('');

      gsap.to(el.querySelectorAll('.c-item'), {
        opacity: 1, y: 0, duration: 0.6, stagger: 0.02, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });

    // 5. Blur Sharpening Focus Reveal (Services & Archive)
    document.querySelectorAll('.blur-reveal-text, #services-section h2, #archive-section h2').forEach(function(el){
      gsap.fromTo(el,
        { filter: 'blur(16px)', opacity: 0, y: 20 },
        {
          filter: 'blur(0px)', opacity: 1, y: 0, duration: 1.3, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%' }
        }
      );
    });

    // 6. Kinetic Scroll Typography Parallax (Projects & Cinema)
    document.querySelectorAll('.kinetic-title').forEach(function(el){
      gsap.to(el, {
        x: '-8%',
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  /* ---------------- 3D Card Tilt & Mouse Tracking Depth Effect ---------------- */
  function bind3DTiltEffects(){
    if(reduceMotion || !window.matchMedia('(hover:hover)').matches) return;
    var cards = document.querySelectorAll('.tilt, .frame, .service-card-3d, .featured-story-card, .cinema-poster-card, .archive-grid-item');
    cards.forEach(function(card){
      card.style.perspective = '1000px';
      var xTo = gsap.quickTo(card, 'rotateY', { duration: 0.4, ease: 'power2.out' });
      var yTo = gsap.quickTo(card, 'rotateX', { duration: 0.4, ease: 'power2.out' });
      var zTo = gsap.quickTo(card, 'z', { duration: 0.4, ease: 'power2.out' });

      card.addEventListener('mousemove', function(e){
        var rect = card.getBoundingClientRect();
        var cx = rect.left + rect.width / 2;
        var cy = rect.top + rect.height / 2;
        var dx = (e.clientX - cx) / (rect.width / 2);
        var dy = (e.clientY - cy) / (rect.height / 2);

        xTo(dx * 8);
        yTo(-dy * 8);
        zTo(15);
      });

      card.addEventListener('mouseleave', function(){
        xTo(0);
        yTo(0);
        zTo(0);
      });
    });
  }

  /* ---------------- Animated Studio Counters ---------------- */
  function animateStudioCounters(){
    if(typeof gsap === 'undefined') return;
    var counterElems = document.querySelectorAll('.studio-counter');
    counterElems.forEach(function(elem){
      var target = parseInt(elem.getAttribute('data-target') || elem.textContent || '0', 10);
      if(!target) return;
      gsap.fromTo(elem,
        { innerText: 0 },
        {
          innerText: target,
          duration: 2,
          ease: 'power2.out',
          snap: { innerText: 1 },
          scrollTrigger: { trigger: elem, start: 'top 85%', once: true }
        }
      );
    });
  }
        var cy = rect.top + rect.height / 2;
        var dx = (e.clientX - cx) / (rect.width / 2);
        var dy = (e.clientY - cy) / (rect.height / 2);
        xTo(dx * 4);
        yTo(-dy * 4);
      });

      card.addEventListener('mouseleave', function(){
        xTo(0);
        yTo(0);
      });
    });
  }

  /* ---------------- Lightbox Modal Engine ---------------- */
  function initLightboxModal(){
    var modal = document.getElementById('lightboxModal');
    var closeBtn = document.getElementById('lightboxClose');
    if(!modal) return;

    window.openLightbox = function(src, title, loc){
      var img = document.getElementById('lightboxImg');
      var cap = document.getElementById('lightboxCaption');
      if(img) img.src = src;
      if(cap) cap.innerHTML = '<span class="t">' + title + '</span><span class="n mono">' + (loc || 'STILLHOUSE ARCHIVE') + '</span>';
      modal.classList.add('active');
    };

    if(closeBtn){
      closeBtn.addEventListener('click', function(){ modal.classList.remove('active'); });
    }
    modal.addEventListener('click', function(e){
      if(e.target === modal) modal.classList.remove('active');
    });
  }

  /* ---------------- Contact Form Pipeline ---------------- */
  function initPublicContactForm(){
    var form = document.getElementById('publicContactForm');
    var msg = document.getElementById('contactSuccessMsg');
    if(!form) return;

    form.addEventListener('submit', function(e){
      e.preventDefault();
      var data = {
        name: document.getElementById('cName').value.trim(),
        email: document.getElementById('cEmail').value.trim(),
        service: document.getElementById('cService').value,
        location: document.getElementById('cLocation').value.trim(),
        message: document.getElementById('cMessage').value.trim()
      };

      fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(function(res){
        if(res.ok){
          form.reset();
          if(msg) msg.style.display = 'block';
        }
      }).catch(function(err){ console.error(err); });
    });
  }

  /* ---------------- Cursor Hover Helpers ---------------- */
  function bindCursorHoverEvents(){
    var ring = document.getElementById('curRing');
    var label = document.getElementById('curLabel');
    if(!ring || !label) return;

    document.querySelectorAll('a, button, .frame, .liquid-button, .nav-cta').forEach(function(target){
      target.addEventListener('mouseenter', function(){
        if(target.classList.contains('frame')){
          label.textContent = 'View';
          label.style.opacity = '1';
          gsap.to(ring, { width: 70, height: 70, borderColor: 'var(--ivory)', duration: 0.3 });
        } else {
          label.style.opacity = '0';
          gsap.to(ring, { width: 50, height: 50, borderColor: 'var(--ink)', duration: 0.3 });
        }
      });
      target.addEventListener('mouseleave', function(){
        label.style.opacity = '0';
        gsap.to(ring, { width: 40, height: 40, borderColor: 'var(--moss)', duration: 0.3 });
      });
    });
  }

  /* ---------------- Mouse Reactive Air-Pushed Typography Engine ---------------- */
  function initReactiveTypography(){
    if(reduceMotion || !window.matchMedia('(hover:hover)').matches) return;
    
    var selector = '.sec-title, .hero-title .it, .hero-title .up, .giant-typo-heading, #manifesto h2, #work h2, #services h2, #projects h2, #films h2, #archive h2, #about h2, #contact h2';
    var titles = document.querySelectorAll(selector);

    titles.forEach(function(titleEl){
      if(titleEl.dataset.charSplit) return;
      titleEl.dataset.charSplit = "true";

      var text = titleEl.innerText;
      if(!text || text.trim() === '') return;
      var html = '';
      for(var i=0; i<text.length; i++){
        var ch = text[i];
        if(ch === ' ') {
          html += ' ';
        } else {
          html += '<span class="char-reactive">' + ch + '</span>';
        }
      }
      titleEl.innerHTML = html;
    });

    var allChars = document.querySelectorAll('.char-reactive');
    window.addEventListener('mousemove', function(e){
      var mx = e.clientX;
      var my = e.clientY;

      allChars.forEach(function(ch){
        var rect = ch.getBoundingClientRect();
        if(rect.top > window.innerHeight || rect.bottom < 0) return;
        var cx = rect.left + rect.width / 2;
        var cy = rect.top + rect.height / 2;
        var dx = cx - mx;
        var dy = cy - my;
        var dist = Math.sqrt(dx * dx + dy * dy);

        if(dist < 140){
          var force = (140 - dist) / 140;
          var pushX = (dx / (dist || 1)) * force * 18;
          var pushY = (dy / (dist || 1)) * force * 18;
          gsap.to(ch, { x: pushX, y: pushY, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
        } else {
          if(ch._gsap && (ch._gsap.x !== 0 || ch._gsap.y !== 0)){
            gsap.to(ch, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
          }
        }
      });
    });
  }

  /* ---------------- 60 FPS Canvas Metaball Liquid System ---------------- */
  function initMetaballsCanvas(){
    var canvas = document.getElementById('metaballCanvas');
    if(!canvas) return;
    var ctx = canvas.getContext('2d');
    
    function resize(){
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    var balls = [
      { x: canvas.width * 0.2, y: canvas.height * 0.3, vx: 0.8, vy: 0.6, r: 120, color: 'rgba(217,169,107,0.14)' },
      { x: canvas.width * 0.7, y: canvas.height * 0.2, vx: -0.7, vy: 0.5, r: 150, color: 'rgba(103,115,79,0.12)' },
      { x: canvas.width * 0.5, y: canvas.height * 0.7, vx: 0.5, vy: -0.8, r: 180, color: 'rgba(247,243,235,0.3)' },
      { x: canvas.width * 0.8, y: canvas.height * 0.8, vx: -0.6, vy: -0.4, r: 130, color: 'rgba(217,169,107,0.16)' },
      { x: canvas.width * 0.15, y: canvas.height * 0.85, vx: 0.4, vy: -0.5, r: 140, color: 'rgba(110,99,80,0.12)' },
      { x: canvas.width * 0.4, y: canvas.height * 0.4, vx: 0.6, vy: 0.7, r: 160, color: 'rgba(251,249,244,0.25)' }
    ];

    var mouseX = canvas.width / 2, mouseY = canvas.height / 2;
    window.addEventListener('mousemove', function(e){
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function render(){
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      balls.forEach(function(b){
        b.x += b.vx;
        b.y += b.vy;

        if(b.x - b.r < 0 || b.x + b.r > canvas.width) b.vx *= -1;
        if(b.y - b.r < 0 || b.y + b.r > canvas.height) b.vy *= -1;

        var dx = mouseX - b.x;
        var dy = mouseY - b.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if(dist < 280){
          b.x += (dx / dist) * 0.3;
          b.y += (dy / dist) * 0.3;
        }

        var grad = ctx.createRadialGradient(b.x, b.y, b.r * 0.1, b.x, b.y, b.r);
        grad.addColorStop(0, b.color);
        grad.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      });

      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
  }

  /* ---------------- Floating Vision Pro Glass Spheres Parallax ---------------- */
  function initFloatingSpheresParallax(){
    if(reduceMotion || !window.matchMedia('(hover:hover)').matches) return;
    var spheres = document.querySelectorAll('.glass-sphere');
    window.addEventListener('mousemove', function(e){
      var mx = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      var my = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);

      spheres.forEach(function(sp, idx){
        var speed = (idx + 1) * 14;
        gsap.to(sp, {
          x: mx * speed,
          y: my * speed,
          duration: 0.8,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      });
    });
  }

  /* ---------------- DIRECT HERO IMAGE MOUSE-FOLLOW & GIMBAL INERTIA ---------------- */
  function initHeroDepthParallax(){
    if(reduceMotion || !window.matchMedia('(hover:hover)').matches) return;

    var heroImg = document.getElementById('heroImg');
    var heroInner = document.querySelector('.hero-inner');
    var heroHaze = document.getElementById('heroHazeLayer');
    var heroLens = document.getElementById('heroLensHighlight');
    if(!heroImg) return;

    var xToHero = gsap.quickTo(heroImg, "x", { duration: 1.4, ease: "power2.out" });
    var yToHero = gsap.quickTo(heroImg, "y", { duration: 1.4, ease: "power2.out" });
    var scaleToHero = gsap.quickTo(heroImg, "scale", { duration: 1.4, ease: "power2.out" });

    var xToInner = heroInner ? gsap.quickTo(heroInner, "x", { duration: 1.2, ease: "power2.out" }) : null;
    var yToInner = heroInner ? gsap.quickTo(heroInner, "y", { duration: 1.2, ease: "power2.out" }) : null;

    var xToHaze = heroHaze ? gsap.quickTo(heroHaze, "x", { duration: 1.0, ease: "power2.out" }) : null;
    var yToHaze = heroHaze ? gsap.quickTo(heroHaze, "y", { duration: 1.0, ease: "power2.out" }) : null;

    var mouseTimeout;
    window.addEventListener('mousemove', function(e){
      if(window.scrollY > window.innerHeight * 1.2) return;
      var mx = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      var my = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);

      // Direct Mouse Displacement (±42px):
      // Move mouse LEFT  -> mx is negative -> heroImg shifts LEFT  (-42px)
      // Move mouse RIGHT -> mx is positive -> heroImg shifts RIGHT (+42px)
      // Move mouse UP    -> my is negative -> heroImg shifts UP    (-42px)
      // Move mouse DOWN  -> my is positive -> heroImg shifts DOWN  (+42px)
      xToHero(mx * 42);
      yToHero(my * 42);
      scaleToHero(1.05);

      if(xToInner && yToInner){
        xToInner(mx * 18);
        yToInner(my * 18);
      }

      if(xToHaze && yToHaze){
        xToHaze(mx * 52);
        yToHaze(my * 52);
      }

      clearTimeout(mouseTimeout);
      mouseTimeout = setTimeout(function(){
        scaleToHero(1.01);
      }, 400);
    });
  }

  /* ---------------- Virtual Camera Light Flares & Lens Shimmer ---------------- */
  function initCinematicVirtualCamera(){
    var heroLens = document.getElementById('heroLensHighlight');
    if(heroLens){
      gsap.to(heroLens, {
        scale: 1.25,
        opacity: 0.9,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    }

    var flares = document.querySelectorAll('.scene-light-flare');
    flares.forEach(function(fl, idx){
      gsap.to(fl, {
        scale: 1.3,
        opacity: 0.95,
        duration: 4 + idx * 2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    });
  }

  /* ---------------- Signature Experiences Showcase Section Controller ---------------- */
  function initSignatureExperiencesSection(){
    var stage = document.getElementById('sigExpStage');
    var navPrev = document.getElementById('sigNavPrev');
    var navNext = document.getElementById('sigNavNext');
    var indicators = document.getElementById('sigExpIndicators');
    if(!stage) return;

    var cards = Array.from(stage.querySelectorAll('.sig-exp-card'));
    var dots = Array.from(indicators ? indicators.querySelectorAll('.sig-dot') : []);
    var currentIndex = 0;
    var autoPlayTimer = null;

    function showPanel(idx){
      if(idx < 0) idx = cards.length - 1;
      if(idx >= cards.length) idx = 0;
      currentIndex = idx;

      cards.forEach(function(card, i){
        if(i === currentIndex){
          card.classList.add('active');
          if(typeof gsap !== 'undefined'){
            var mediaImg = card.querySelector('.sig-exp-media img');
            var content = card.querySelector('.sig-exp-content');
            if(mediaImg) gsap.fromTo(mediaImg, { scale: 1.08, opacity: 0.8 }, { scale: 1.03, opacity: 1, duration: 1.2, ease: 'power2.out' });
            if(content) gsap.fromTo(content, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power2.out', delay: 0.1 });
          }
        } else {
          card.classList.remove('active');
        }
      });

      dots.forEach(function(dot, i){
        if(i === currentIndex){
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
    }

    /* Mouse Parallax on Featured Stories Stage (10-20px movement) */
    stage.addEventListener('mousemove', function(e){
      var rect = stage.getBoundingClientRect();
      var relX = e.clientX - rect.left - (rect.width / 2);
      var relY = e.clientY - rect.top - (rect.height / 2);
      var moveImgX = (relX / rect.width) * 20;
      var moveImgY = (relY / rect.height) * 20;
      var moveTextX = (relX / rect.width) * 10;
      var moveTextY = (relY / rect.height) * 10;

      var activeCard = stage.querySelector('.sig-exp-card.active');
      if(activeCard && typeof gsap !== 'undefined'){
        var activeImg = activeCard.querySelector('.sig-exp-media img');
        var activeText = activeCard.querySelector('.sig-exp-content');
        if(activeImg) gsap.to(activeImg, { x: moveImgX, y: moveImgY, duration: 1.4, ease: 'power2.out' });
        if(activeText) gsap.to(activeText, { x: moveTextX, y: moveTextY, duration: 1.2, ease: 'power2.out' });
      }
    });

    stage.addEventListener('mouseleave', function(){
      var activeCard = stage.querySelector('.sig-exp-card.active');
      if(activeCard && typeof gsap !== 'undefined'){
        var activeImg = activeCard.querySelector('.sig-exp-media img');
        var activeText = activeCard.querySelector('.sig-exp-content');
        if(activeImg) gsap.to(activeImg, { x: 0, y: 0, duration: 1.6, ease: 'power2.out' });
        if(activeText) gsap.to(activeText, { x: 0, y: 0, duration: 1.4, ease: 'power2.out' });
      }
    });

    if(navPrev){
      navPrev.addEventListener('click', function(){
        showPanel(currentIndex - 1);
        resetAutoPlay();
      });
    }
    if(navNext){
      navNext.addEventListener('click', function(){
        showPanel(currentIndex + 1);
        resetAutoPlay();
      });
    }

    dots.forEach(function(dot, i){
      dot.addEventListener('click', function(){
        showPanel(i);
        resetAutoPlay();
      });
    });

    function startAutoPlay(){
      if(autoPlayTimer) clearInterval(autoPlayTimer);
      autoPlayTimer = setInterval(function(){
        showPanel(currentIndex + 1);
      }, 7000);
    }

    function resetAutoPlay(){
      if(autoPlayTimer) clearInterval(autoPlayTimer);
      startAutoPlay();
    }

    if(cards.length > 0){
      showPanel(0);
      startAutoPlay();
    }
  }

  /* ---------------- Premium Section-Based Single Page Experience Engine ---------------- */
  function initSectionBasedExperience(){
    var containerMap = {
      'home': 'home-section',
      'hero': 'home-section',
      'signature-stories': 'home-section',
      'work': 'work-section',
      'projects': 'work-section',
      'pinnedExhibition': 'work-section',
      'services': 'services-section',
      'films': 'films-section',
      'archive': 'archive-section',
      'manifesto': 'about-section',
      'about': 'about-section',
      'studio': 'about-section',
      'process': 'about-section',
      'testimonialsSection': 'about-section',
      'lastFrame': 'about-section',
      'contact': 'contact-section'
    };

    var currentViewKey = 'home';
    var isTransitioning = false;

    function applyView(targetKey, animate){
      var targetContainerId = containerMap[targetKey] || 'home-section';
      var targetContainer = document.getElementById(targetContainerId);
      if(!targetContainer) targetContainer = document.getElementById('home-section');
      if(!targetContainer) return;

      var currentContainerId = containerMap[currentViewKey] || 'home-section';
      var currentContainer = document.getElementById(currentContainerId);

      // Force failsafe reset of transition state
      setTimeout(function(){ isTransitioning = false; }, 500);

      // Update active nav link states
      document.querySelectorAll('header#nav .links a, .mobile-menu-overlay a, footer .footer-links a').forEach(function(link){
        var href = link.getAttribute('href');
        var linkTargetKey = href ? href.replace('#', '') : '';
        if(linkTargetKey === '' || linkTargetKey === 'home') linkTargetKey = 'home';
        var linkContainerId = containerMap[linkTargetKey] || 'home-section';

        if(linkContainerId === targetContainerId){
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });

      // Hard display target section view
      document.querySelectorAll('.site-section-view').forEach(function(view){
        if(view === targetContainer){
          view.style.setProperty('display', 'block', 'important');
          view.style.setProperty('visibility', 'visible', 'important');
          view.style.setProperty('opacity', '1', 'important');
          view.classList.add('active-view');
        } else {
          view.style.setProperty('display', 'none', 'important');
          view.style.setProperty('visibility', 'hidden', 'important');
          view.style.setProperty('opacity', '0', 'important');
          view.classList.remove('active-view');
        }
      });

      // Reset scroll position to top
      if(window.stillhouseLenis) window.stillhouseLenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);

      // Scope Floating Collage Animation Exclusively to Work / Projects View
      var pinnedEl = document.getElementById('pinnedExhibition');
      var pinSpacer = pinnedEl ? pinnedEl.closest('.pin-spacer') : null;
      if(targetContainerId === 'work-section'){
        if(pinnedEl) pinnedEl.style.display = 'block';
        if(pinSpacer) pinSpacer.style.display = 'block';
        if(typeof ScrollTrigger !== 'undefined'){
          var st = ScrollTrigger.getById('pinnedCollageTrigger');
          if(st) st.enable();
        }
      } else {
        if(pinnedEl) pinnedEl.style.display = 'none';
        if(pinSpacer) pinSpacer.style.display = 'none';
        if(typeof ScrollTrigger !== 'undefined'){
          var st2 = ScrollTrigger.getById('pinnedCollageTrigger');
          if(st2) st2.disable();
        }
      }

      if(typeof ScrollTrigger !== 'undefined'){
        ScrollTrigger.refresh();
      }

      currentViewKey = targetKey;
    }

    /* Global Click Event Delegation Failsafe for Navigation */
    document.addEventListener('click', function(e){
      var link = e.target.closest('a[href*="#"], .brand');
      if(!link) return;
      var href = link.getAttribute('href');
      if(!href) return;
      var hashIdx = href.indexOf('#');
      if(hashIdx === -1) return;
      var targetKey = href.substring(hashIdx + 1);
      if(!targetKey || targetKey === 'home') targetKey = 'home';

      if(containerMap[targetKey]){
        e.preventDefault();
        applyView(targetKey, true);
        var mobileOverlay = document.getElementById('mobileMenuOverlay');
        if(mobileOverlay) mobileOverlay.classList.remove('active');
      }
    });

    window.addEventListener('hashchange', function(){
      var currentHash = window.location.hash.replace('#', '') || 'home';
      applyView(currentHash, true);
    });

    var initialHash = window.location.hash.replace('#', '');
    var initialKey = initialHash || 'home';
    applyView(initialKey, false);
  }

  // Execute Navigation Engine Immediately on Script Load
  initSectionBasedExperience();

  /* ---------------- Featured Wedding Story Modal Controller ---------------- */
  function initFeaturedStoryModal(){
    var openBtn = document.getElementById('openFeaturedStoryBtn');
    var closeBtn = document.getElementById('closeFeaturedStoryBtn');
    var modal = document.getElementById('featuredStoryModal');
    if(!openBtn || !modal) return;

    openBtn.addEventListener('click', function(){
      modal.style.display = 'block';
      setTimeout(function(){ modal.classList.add('active'); }, 10);
      document.body.style.overflow = 'hidden';
    });

    if(closeBtn){
      closeBtn.addEventListener('click', function(){
        modal.classList.remove('active');
        setTimeout(function(){
          modal.style.display = 'none';
          document.body.style.overflow = '';
        }, 500);
      });
    }

    var heroCard = document.getElementById('featuredStoryHeroCard');
    if(heroCard){
      heroCard.addEventListener('mousemove', function(e){
        var rect = heroCard.getBoundingClientRect();
        var relX = e.clientX - rect.left - (rect.width / 2);
        var relY = e.clientY - rect.top - (rect.height / 2);
        var imgX = (relX / rect.width) * 18;
        var imgY = (relY / rect.height) * 18;
        var textX = (relX / rect.width) * 8;
        var textY = (relY / rect.height) * 8;
        var img = heroCard.querySelector('img');
        var content = heroCard.querySelector('.featured-story-content');
        if(img && typeof gsap !== 'undefined') gsap.to(img, { x: imgX, y: imgY, duration: 1.4, ease: 'power2.out' });
        if(content && typeof gsap !== 'undefined') gsap.to(content, { x: textX, y: textY, duration: 1.2, ease: 'power2.out' });
      });

      heroCard.addEventListener('mouseleave', function(){
        var img = heroCard.querySelector('img');
        var content = heroCard.querySelector('.featured-story-content');
        if(img && typeof gsap !== 'undefined') gsap.to(img, { x: 0, y: 0, duration: 1.6, ease: 'power2.out' });
        if(content && typeof gsap !== 'undefined') gsap.to(content, { x: 0, y: 0, duration: 1.4, ease: 'power2.out' });
      });
    }
  }

  /* ---------------- Live GSAP Animated Counters ---------------- */
  function initLiveCounters(){
    var counterNodes = document.querySelectorAll('.counter-number');
    if(counterNodes.length === 0 || typeof ScrollTrigger === 'undefined') return;

    counterNodes.forEach(function(node){
      var targetVal = parseInt(node.getAttribute('data-target'), 10) || 0;
      ScrollTrigger.create({
        trigger: node,
        start: 'top 85%',
        once: true,
        onEnter: function(){
          var counterObj = { val: 0 };
          gsap.to(counterObj, {
            val: targetVal,
            duration: 2.2,
            ease: 'power2.out',
            onUpdate: function(){
              node.textContent = Math.floor(counterObj.val);
            }
          });
        }
      });
    });
  }

  /* ---------------- Before / After Image Comparison Drag Slider ---------------- */
  function initBeforeAfterSlider(){
    var slider = document.getElementById('beforeAfterSlider');
    var afterLayer = document.getElementById('baAfterLayer');
    var handle = document.getElementById('baHandle');
    if(!slider || !afterLayer || !handle) return;

    var isDragging = false;

    function setPosition(x){
      var rect = slider.getBoundingClientRect();
      var offsetX = x - rect.left;
      if(offsetX < 0) offsetX = 0;
      if(offsetX > rect.width) offsetX = rect.width;
      var pct = (offsetX / rect.width) * 100;
      afterLayer.style.width = pct + '%';
      handle.style.left = pct + '%';
    }

    slider.addEventListener('mousedown', function(e){
      isDragging = true;
      setPosition(e.clientX);
    });

    window.addEventListener('mousemove', function(e){
      if(!isDragging) return;
      setPosition(e.clientX);
    });

    window.addEventListener('mouseup', function(){
      isDragging = false;
    });

    slider.addEventListener('touchstart', function(e){
      isDragging = true;
      if(e.touches[0]) setPosition(e.touches[0].clientX);
    });

    window.addEventListener('touchmove', function(e){
      if(!isDragging) return;
      if(e.touches[0]) setPosition(e.touches[0].clientX);
    });

    window.addEventListener('touchend', function(){
      isDragging = false;
    });
  }

  /* ---------------- Global 3D Card Parallax & Depth Elevation ---------------- */
  function initGlobalCardDepthInteraction(){
    document.querySelectorAll('#workEditorialGrid .frame, #archiveEditorialGrid .frame, .award-card, .timeline-card, .insta-card').forEach(function(card){
      card.addEventListener('mousemove', function(e){
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left - (rect.width / 2);
        var y = e.clientY - rect.top - (rect.height / 2);
        var rotateX = (-y / rect.height) * 8;
        var rotateY = (x / rect.width) * 8;
        if(typeof gsap !== 'undefined'){
          gsap.to(card, {
            rotationX: rotateX,
            rotationY: rotateY,
            scale: 1.02,
            duration: 0.5,
            ease: 'power2.out',
            transformPerspective: 1000
          });
        }
      });
      card.addEventListener('mouseleave', function(){
        if(typeof gsap !== 'undefined'){
          gsap.to(card, {
            rotationX: 0,
            rotationY: 0,
            scale: 1,
            duration: 0.7,
            ease: 'power2.out'
          });
        }
      });
    });
  }

  // Auto-init on DOMContentLoaded
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', initStillhouseEngine);
  } else {
    initStillhouseEngine();
  }

  window.stillhouseEngine = {
    init: initStillhouseEngine,
    reinit: bindDynamicAnimations
  };
})(window);
