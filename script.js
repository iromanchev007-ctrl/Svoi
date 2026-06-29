/* =========================================================
   Автосервис «Свой» — script.js
   Vanilla JS, no dependencies.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Helpers ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- Current year in footer ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Images: fade in real photo, fall back to placeholder ----------
     Each <img class="js-img"> sits over a CSS fallback (icon / emblem / letter).
     On success the photo fades in; on error the photo is hidden so the
     fallback stays visible (no broken-image icon). */
  $$(".js-img").forEach((img) => {
    const reveal = () => img.classList.add("is-loaded");
    const fail = () => {
      img.classList.remove("is-loaded");
      img.style.display = "none";
      // collapse the wrapper (e.g. hero emblem) so no empty gap is left
      if (img.hasAttribute("data-collapse-on-error") && img.parentElement) {
        img.parentElement.style.display = "none";
      }
    };
    if (img.complete) {
      img.naturalWidth > 0 ? reveal() : fail();
    }
    img.addEventListener("load", reveal);
    img.addEventListener("error", fail);
  });

  /* ---------- Header: shrink/darken on scroll ---------- */
  const header = $("#header");
  const onScroll = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 20);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const burger = $("#burger");
  const nav = $("#nav");
  const closeMenu = () => {
    if (!nav || !burger) return;
    nav.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
  };
  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    });
    $$(".nav__link, .nav__cta", nav).forEach((a) =>
      a.addEventListener("click", closeMenu)
    );
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* =========================================================
     Car brands & models
     ========================================================= */
  const OTHER = "__other__";
  const CARS = {
    "LADA (ВАЗ)": ["Granta", "Vesta", "XRAY", "Largus", "Niva Legend", "Niva Travel", "Kalina", "Priora", "2107", "2114"],
    "Toyota": ["Camry", "Corolla", "RAV4", "Land Cruiser", "Land Cruiser Prado", "Highlander", "Avensis", "Hilux", "Yaris"],
    "Volkswagen": ["Polo", "Golf", "Passat", "Tiguan", "Touareg", "Jetta", "Teramont", "Caddy"],
    "Kia": ["Rio", "Ceed", "Cerato", "Sportage", "Sorento", "Optima", "K5", "Soul"],
    "Hyundai": ["Solaris", "Creta", "Tucson", "Santa Fe", "Elantra", "Sonata", "i30", "Accent"],
    "Nissan": ["Almera", "Qashqai", "X-Trail", "Juke", "Teana", "Murano", "Note", "Pathfinder"],
    "BMW": ["1 серия", "3 серия", "5 серия", "7 серия", "X1", "X3", "X5", "X6", "X7"],
    "Mercedes-Benz": ["A-Class", "C-Class", "E-Class", "S-Class", "GLA", "GLC", "GLE", "GLS", "Vito"],
    "Audi": ["A3", "A4", "A6", "A8", "Q3", "Q5", "Q7", "Q8"],
    "Skoda": ["Octavia", "Rapid", "Fabia", "Superb", "Kodiaq", "Karoq"],
    "Renault": ["Logan", "Sandero", "Duster", "Kaptur", "Arkana", "Megane", "Fluence"],
    "Ford": ["Focus", "Mondeo", "Fiesta", "Kuga", "Explorer", "EcoSport", "Transit"],
    "Chevrolet": ["Cruze", "Aveo", "Lacetti", "Cobalt", "Niva", "Captiva", "Lanos"],
    "Mazda": ["3", "6", "CX-5", "CX-7", "CX-9", "CX-30"],
    "Honda": ["Civic", "Accord", "CR-V", "Pilot", "Fit"],
    "Mitsubishi": ["Lancer", "Outlander", "Pajero", "ASX", "Eclipse Cross"],
    "Lexus": ["RX", "NX", "LX", "ES", "GX", "IS"],
    "Volvo": ["XC40", "XC60", "XC90", "S60", "S90", "V40"],
    "Land Rover": ["Range Rover", "Range Rover Sport", "Range Rover Evoque", "Discovery", "Discovery Sport", "Defender"],
    "Porsche": ["Cayenne", "Macan", "Panamera", "911"],
    "Subaru": ["Forester", "Outback", "XV", "Impreza", "Legacy"],
    "Suzuki": ["Vitara", "SX4", "Jimny", "Swift", "Grand Vitara"],
    "Geely": ["Coolray", "Atlas", "Atlas Pro", "Tugella", "Monjaro", "Emgrand"],
    "Chery": ["Tiggo 4", "Tiggo 7 Pro", "Tiggo 8 Pro", "Arrizo 8"],
    "Haval": ["Jolion", "F7", "F7x", "H6", "Dargo"],
    "Opel": ["Astra", "Corsa", "Insignia", "Mokka", "Zafira"],
    "Peugeot": ["208", "308", "408", "3008", "Partner"],
    "Citroen": ["C4", "C5", "Berlingo", "C3 Aircross"],
    "GAZ (ГАЗ)": ["Газель Next", "Газель Бизнес", "Соболь", "Волга"],
    "UAZ (УАЗ)": ["Patriot", "Hunter", "Profi", "Pickup", "Буханка"],
  };

  const brandSelect = $("#brand");
  const modelSelect = $("#model");
  const brandOtherField = $("#brandOtherField");
  const brandOtherInput = $("#brandOther");
  const modelOtherField = $("#modelOtherField");
  const modelOtherInput = $("#modelOther");

  const makeOption = (value, label) => {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = label || value;
    return opt;
  };

  /* Populate brands (alphabetical) + "Другое" */
  if (brandSelect) {
    Object.keys(CARS)
      .sort((a, b) => a.localeCompare(b, "ru"))
      .forEach((brand) => brandSelect.appendChild(makeOption(brand, brand)));
    brandSelect.appendChild(makeOption(OTHER, "Другое (нет в списке)"));
  }

  const setBrandOther = (show) => {
    if (!brandOtherField) return;
    brandOtherField.hidden = !show;
    if (!show && brandOtherInput) brandOtherInput.value = "";
  };
  const setModelOther = (show) => {
    if (!modelOtherField) return;
    modelOtherField.hidden = !show;
    if (!show && modelOtherInput) modelOtherInput.value = "";
  };

  /* Fill models for a given brand */
  const fillModels = (brand) => {
    if (!modelSelect) return;
    modelSelect.innerHTML = "";
    const models = CARS[brand];

    if (!models) {
      // Brand entered manually / unknown -> manual model only
      modelSelect.appendChild(makeOption("", "Введите модель вручную"));
      modelSelect.value = "";
      modelSelect.disabled = true;
      setModelOther(true);
      return;
    }

    const ph = makeOption("", "Выберите модель");
    ph.disabled = true;
    ph.selected = true;
    ph.hidden = true;
    modelSelect.appendChild(ph);
    models.forEach((m) => modelSelect.appendChild(makeOption(m, m)));
    modelSelect.appendChild(makeOption(OTHER, "Другое (нет в списке)"));
    modelSelect.disabled = false;
    setModelOther(false);
  };

  if (brandSelect) {
    brandSelect.addEventListener("change", () => {
      const val = brandSelect.value;
      if (val === OTHER) {
        setBrandOther(true);
        // unknown brand -> let user type model manually
        if (modelSelect) {
          modelSelect.innerHTML = "";
          modelSelect.appendChild(makeOption("", "Введите модель вручную"));
          modelSelect.disabled = true;
        }
        setModelOther(true);
        if (brandOtherInput) brandOtherInput.focus();
      } else {
        setBrandOther(false);
        fillModels(val);
      }
    });
  }

  if (modelSelect) {
    modelSelect.addEventListener("change", () => {
      setModelOther(modelSelect.value === OTHER);
      if (modelSelect.value === OTHER && modelOtherInput) modelOtherInput.focus();
    });
  }

  /* ---------- Light phone formatting (RU) ---------- */
  const phone = $("#phone");
  if (phone) {
    phone.addEventListener("input", () => {
      let d = phone.value.replace(/\D/g, "");
      if (!d) { phone.value = ""; return; }
      if (d[0] === "8") d = "7" + d.slice(1);
      if (d[0] !== "7") d = "7" + d;
      d = d.slice(0, 11);
      let out = "+7";
      if (d.length > 1) out += " (" + d.slice(1, 4);
      if (d.length >= 4) out += ") " + d.slice(4, 7);
      if (d.length >= 7) out += "-" + d.slice(7, 9);
      if (d.length >= 9) out += "-" + d.slice(9, 11);
      phone.value = out;
    });
  }

  /* =========================================================
     Form submit (stub — no real sending)
     ========================================================= */
  const form = $("#requestForm");
  const success = $("#formSuccess");
  const resetBtn = $("#formReset");

  const showForm = () => {
    if (form) form.hidden = false;
    if (success) success.hidden = true;
  };
  const showSuccess = () => {
    if (form) form.hidden = true;
    if (success) {
      success.hidden = false;
      success.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  // Ensure the FORM is visible on first load (never the "thank you").
  showForm();

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;

      // Stub: collect data (could be sent to a backend later)
      const data = {
        name: $("#name") ? $("#name").value.trim() : "",
        phone: phone ? phone.value.trim() : "",
        email: $("#email") ? $("#email").value.trim() : "",
        brand: brandSelect && brandSelect.value === OTHER
          ? (brandOtherInput ? brandOtherInput.value.trim() : "")
          : (brandSelect ? brandSelect.value : ""),
        model: modelSelect && modelSelect.value === OTHER
          ? (modelOtherInput ? modelOtherInput.value.trim() : "")
          : (modelSelect ? modelSelect.value : (modelOtherInput ? modelOtherInput.value.trim() : "")),
        comment: $("#comment") ? $("#comment").value.trim() : "",
      };
      // eslint-disable-next-line no-console
      console.log("Заявка (заглушка):", data);

      form.reset();
      setBrandOther(false);
      setModelOther(false);
      if (modelSelect) {
        modelSelect.innerHTML =
          '<option value="" selected disabled hidden>Сначала выберите марку</option>';
        modelSelect.disabled = true;
      }
      showSuccess();
    });
  }

  if (resetBtn) resetBtn.addEventListener("click", showForm);
})();
