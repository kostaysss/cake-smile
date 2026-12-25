/* ===== cake.smile — script ===== */
(function () {
  "use strict";

  /* --------------------------------------------------------------
     НАСТРОЙКА: укажите ваш Telegram-логин (без @).
     Все кнопки «Написать/Заказать» ведут сюда.
  ---------------------------------------------------------------- */
  var TELEGRAM_USERNAME = "cakesmilee"; // Telegram-логин кондитерской
  var TG_LINK = "https://t.me/" + TELEGRAM_USERNAME;
  document.querySelectorAll('.js-tg[href="#"]').forEach(function (link) {
    link.href = TG_LINK;
    link.target = "_blank";
    link.rel = "noopener";
  });


  /* ===== Мобильное меню ===== */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  if (burger && nav) {
    var setMenuOpen = function (open) {
      nav.classList.toggle("open", open);
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
    };

    burger.addEventListener("click", function () {
      setMenuOpen(burger.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenuOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !nav.classList.contains("open")) return;
      setMenuOpen(false);
      burger.focus();
    });
  }

  /* ===== Прозрачная шапка на главной (поверх hero) ===== */
  (function () {
    if (!document.body.classList.contains("home")) return;
    var header = document.querySelector(".site-header");
    var hero = document.querySelector(".hero-d");
    if (!header || !hero) return;
    var onScroll = function () {
      var threshold = window.matchMedia("(max-width: 900px)").matches ? 48 : hero.offsetHeight - header.offsetHeight - 10;
      header.classList.toggle("scrolled", window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  })();

  /* Mobile home: damp scroll progress before painting the colour and motion. */
  (function () {
    var hero = document.querySelector(".home .hero-d");
    var catalog = document.getElementById("catalog");
    if (!hero || !catalog) return;

    var mobile = window.matchMedia("(max-width: 900px)");
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    var root = document.body;
    var frame = 0;
    var lastTime = 0;
    var current = null;

    function clamp(value) { return Math.max(0, Math.min(1, value)); }
    function smooth(value) { return value * value * (3 - 2 * value); }

    function render(time) {
      frame = 0;
      if (!mobile.matches || reduced.matches) {
        root.classList.remove("hero-motion");
        catalog.style.removeProperty("--catalog-color");
        catalog.style.removeProperty("--curve-shift");
        current = null;
        lastTime = 0;
        return;
      }

      root.classList.add("hero-motion");
      var heroBounds = hero.getBoundingClientRect();
      var viewport = window.innerHeight;
      var target = clamp(-heroBounds.top / (heroBounds.height * .9));
      if (target === current && !lastTime) return;
      var dt = lastTime ? Math.min(time - lastTime, 64) : 16;
      lastTime = time;
      if (current === null) current = target;
      current += (target - current) * (1 - Math.exp(-dt / 155));
      if (Math.abs(target - current) < .001) current = target;

      var progress = smooth(current);
      var entrance = smooth(clamp((current - .04) / .53));
      var colour = [197, 175, 203].map(function (value, index) {
        return Math.round(value + ([236, 228, 240][index] - value) * entrance);
      });

      hero.style.setProperty("--hero-shift", (progress * 32).toFixed(2) + "px");
      hero.style.setProperty("--hero-scale", (1 + progress * .035).toFixed(4));
      hero.style.setProperty("--hero-photo-opacity", (1 - progress * .72).toFixed(4));
      catalog.style.setProperty("--curve-shift", ((1 - entrance) * 32).toFixed(2) + "px");
      catalog.style.setProperty("--catalog-color", "rgb(" + colour.join(", ") + ")");
      catalog.style.setProperty("--catalog-shift", ((1 - entrance) * 22).toFixed(2) + "px");
      catalog.style.setProperty("--catalog-opacity", (.5 + entrance * .5).toFixed(3));
      catalog.style.setProperty("--ornament-scale", (.85 + entrance * .15).toFixed(3));

      if (current !== target) schedule();
      else lastTime = 0;
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(render);
    }

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    mobile.addEventListener("change", schedule);
    reduced.addEventListener("change", schedule);
  })();

  /* ===== Подготовка заявки ===== */
  var requestMount = document.querySelector("[data-order-form]");
  if (requestMount) {
    requestMount.innerHTML = `
      <div class="container">
      <div class="calc-head">
        <h2>Подготовьте заявку</h2>
        <p class="section-sub">Укажите детали заказа. Скопируйте готовую заявку и отправьте её в Telegram или MAX.</p>
      </div>
      <form class="calc-v2" id="calcForm">
        <div class="request-fields">
          <label for="requestGuests">Количество гостей</label>
          <input id="requestGuests" name="guests" type="number" inputmode="numeric" min="1" step="1" placeholder="Например, 27" required />
          <label for="requestDate">Дата события <span>(если известна)</span></label>
          <input id="requestDate" name="date" type="date" />
          <label for="requestOccasion">Повод</label>
          <select id="requestOccasion" name="occasion">
            <option value="">Выберите повод</option><option>День рождения</option><option>Свадьба</option><option>Детский праздник</option><option>Корпоратив</option><option>Без повода</option><option>Другой повод</option>
          </select>
          <label for="requestFlavor">Вкус</label>
          <select id="requestFlavor" name="taste">
            <option value="">Помогите выбрать / нужна дегустация</option><option>Пломбир</option><option>Шоколад — вишня</option><option>Сникерс</option><option>Шоколад — банан — карамель</option><option>Манго — маракуйя</option><option>Фисташка — малина</option><option>Красный бархат с клубникой</option><option>Шоколадный с крошкой</option><option>Ряженка — брусника</option><option>Лайм — базилик — клубника</option><option>Лаванда — черника</option><option>Морковь — лимон</option><option>Тирамису</option><option>Павлова</option><option>Медовик</option><option>Наполеон</option>
          </select>
          <label for="requestFulfillment">Получение заказа</label>
          <select id="requestFulfillment" name="fulfillment">
            <option value="">Выберите способ получения</option><option>Доставка</option><option>Самовывоз</option>
          </select>
        </div>
        <div class="calc-summary">
          <label class="request-draft-label" for="requestDraft">Текст заявки</label>
          <textarea id="requestDraft" rows="7" readonly></textarea>
          <div class="request-actions">
            <button type="button" class="btn btn-light" id="copyRequest">Скопировать заявку</button>
            <a class="btn btn-light request-phone" href="tel:+79819479913">8 (981) 947-99-13</a>
            <a class="btn btn-primary" id="openRequest" href="https://t.me/cakesmilee" target="_blank" rel="noopener">Открыть Telegram</a>
            <a class="btn btn-primary request-max" href="https://web.max.ru/303255451?" target="_blank" rel="noopener">Открыть MAX</a>
          </div>
          <p class="calc-note" id="calcNote" role="status"></p>
        </div>
      </form>
    </div>
    `;
  }
  var calcForm = document.getElementById("calcForm");
  if (calcForm) {
    var draft = document.getElementById("requestDraft");
    var copy = document.getElementById("copyRequest");
    var open = document.getElementById("openRequest");
    var note = document.getElementById("calcNote");
    var guests = calcForm.elements.guests;
    var pageName = window.location.pathname.split("/").pop();
    var eventPages = /^(?:index|catalog-(?:wedding|birthday|kids|company)|wedding-.+)\.html$/;
    var itemTitle = document.title.split(" — ")[0];
    if (pageName && !eventPages.test(pageName)) guests.required = false;

    function updateDraft() {
      var date = calcForm.elements.date.value;
      var parts = ["Здравствуйте! Хочу оформить заказ в cake.smile."];
      if (pageName && pageName !== "index.html" && itemTitle) parts.push("Раздел: " + itemTitle);
      if (guests.value && guests.validity.valid) parts.push("Количество гостей: " + guests.value);
      if (date) parts.push("Дата события: " + date.split("-").reverse().join("."));
      if (calcForm.elements.occasion.value) parts.push("Повод: " + calcForm.elements.occasion.value);
      parts.push("Вкус: " + (calcForm.elements.taste.value || "помогите выбрать / нужна дегустация"));
      if (calcForm.elements.fulfillment && calcForm.elements.fulfillment.value) {
        parts.push("Получение заказа: " + calcForm.elements.fulfillment.value);
      }
      parts.push("Подскажите, пожалуйста, по стоимости и срокам.");
      draft.value = parts.join("\n");
      open.href = TG_LINK + "?text=" + encodeURIComponent(draft.value);
      note.textContent = "";
    }

    calcForm.addEventListener("input", updateDraft);
    calcForm.addEventListener("change", updateDraft);
    calcForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (calcForm.reportValidity()) draft.focus();
    });
    open.addEventListener("click", function (event) {
      if (!calcForm.reportValidity()) event.preventDefault();
    });
    copy.addEventListener("click", async function () {
      if (!calcForm.reportValidity()) return;
      try {
        await navigator.clipboard.writeText(draft.value);
        note.textContent = "Заявка скопирована.";
      } catch (error) {
        draft.focus();
        draft.select();
        note.textContent = "Скопируйте выделенный текст вручную.";
      }
    });
    updateDraft();
  }

  /* ===== Соц-иконки в футере (бренд-колонка) ===== */
  var brandCol = document.querySelector(".site-footer .footer-col");
  if (brandCol && !brandCol.querySelector(".footer-social")) {
    var tg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212-.07-.062-.174-.041-.249-.024-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>';
    var ig = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>';
    var soc = document.createElement("div");
    soc.className = "footer-social";
    soc.innerHTML =
      '<a href="' + TG_LINK + '" target="_blank" rel="noopener" aria-label="Telegram">' + tg + "</a>" +
      '<a href="https://www.instagram.com/cakesmile.ru/" target="_blank" rel="noopener" aria-label="Instagram">' + ig + "</a>";
    brandCol.appendChild(soc);
  }

  /* ===== Кнопка «Написать в Telegram» в мобильном меню ===== */
  var navMenu = document.getElementById("nav");
  if (navMenu && !navMenu.querySelector(".nav-mobile-cta")) {
    var plane = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.9 4.3 2.6 11.3c-1 .4-1 1.3 0 1.6l4.8 1.5 1.8 5.7c.2.6.8.7 1.2.3l2.7-2.5 4.7 3.4c.6.4 1.3.1 1.5-.6L23.4 5.2c.2-.8-.5-1.4-1.5-.9z" fill="currentColor"/></svg>';
    var mcta = document.createElement("a");
    mcta.className = "nav-mobile-cta";
    mcta.setAttribute("href", TG_LINK);
    mcta.setAttribute("target", "_blank");
    mcta.setAttribute("rel", "noopener");
    mcta.innerHTML = plane + "Написать в Telegram";
    navMenu.appendChild(mcta);
    var maxCta = document.createElement("a");
    maxCta.className = "nav-mobile-cta nav-mobile-max";
    maxCta.href = "https://web.max.ru/303255451?";
    maxCta.target = "_blank";
    maxCta.rel = "noopener";
    maxCta.textContent = "Написать в MAX";
    navMenu.appendChild(maxCta);
  }

  /* ===== Год в подвале ===== */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ===== Карусель отзывов (стрелки + перетаскивание) ===== */
  (function () {
    var rail = document.querySelector(".reviews-rail");
    if (!rail) return;
    var track = rail.querySelector(".reviews-track");
    var prev = rail.querySelector(".rev-prev");
    var next = rail.querySelector(".rev-next");
    var step = function () { return Math.max(240, track.clientWidth * 0.85); };
    if (prev) prev.addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
    if (next) next.addEventListener("click", function () { track.scrollBy({ left: step(), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
    var down = false, sx = 0, sl = 0;
    track.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button !== 0) return; down = true; sx = e.clientX; sl = track.scrollLeft; });
    track.addEventListener("pointermove", function (e) { if (!down) return; track.scrollLeft = sl - (e.clientX - sx); });
    window.addEventListener("pointerup", function () { down = false; });
    window.addEventListener("pointercancel", function () { down = false; });
  })();

  /* Section headings softly fade in on their first entry. */
  (function () {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        entry.target.classList.add("section-arrived");
      });
    });

    document.querySelectorAll(".section-head").forEach(function (heading) {
      if (heading.getBoundingClientRect().top >= window.innerHeight) {
        observer.observe(heading);
      }
    });
  })();
})();
