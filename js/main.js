(function () {
  "use strict";

  /* ---------- Mobile navigation ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    toggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
    nav.classList.toggle("is-open", !open);
  });

  nav.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      nav.classList.remove("is-open");
    })
  );

  /* ---------- Highlight nav link for the section in view ---------- */
  const navLinks = [...nav.querySelectorAll("a")];
  const sectionFor = { home: "#home", movies: "#movies", about: "#about", contact: "#contact" };
  const observed = Object.keys(sectionFor)
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActive = (id) =>
    navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === sectionFor[id]));

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) setActive(e.target.id);
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  observed.forEach((s) => io.observe(s));

  /* ---------- Carousel helper ---------- */
  function setupCarousel(root, { onIndex } = {}) {
    const track = root.querySelector("[data-track]");
    const prev = root.querySelector("[data-prev]");
    const next = root.querySelector("[data-next]");
    const items = [...track.children];
    let index = 0;

    const overflows = () => track.scrollWidth - track.clientWidth > 2;

    function go(i) {
      index = (i + items.length) % items.length;
      if (overflows()) {
        track.scrollTo({ left: items[index].offsetLeft - items[0].offsetLeft, behavior: "smooth" });
      }
      update();
    }

    function update() {
      if (prev) prev.disabled = index === 0;
      if (onIndex) onIndex(index, items);
    }

    // keep index in sync when the user swipes / scrolls the track
    let t;
    track.addEventListener("scroll", () => {
      clearTimeout(t);
      t = setTimeout(() => {
        if (!overflows()) return;
        const left = track.scrollLeft;
        let best = 0;
        items.forEach((it, i) => {
          const d = Math.abs(it.offsetLeft - items[0].offsetLeft - left);
          if (d < Math.abs(items[best].offsetLeft - items[0].offsetLeft - left)) best = i;
        });
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2 && index > best) best = index;
        index = best;
        update();
      }, 80);
    });

    if (next) next.addEventListener("click", () => go(index + 1));
    if (prev) prev.addEventListener("click", () => go(index - 1));

    update();
    return { go, items };
  }

  /* Movies: the white-bordered "active" card follows the arrow and hover */
  const movies = document.querySelector("#movies .carousel");
  const movieCarousel = setupCarousel(movies, {
    onIndex: (i, items) => items.forEach((c, n) => c.classList.toggle("is-active", n === i)),
  });
  movieCarousel.items.forEach((card, i) =>
    card.addEventListener("mouseenter", () => {
      movieCarousel.items.forEach((c, n) => c.classList.toggle("is-active", n === i));
    })
  );

  /* Behind the scenes: red scrollbar thumb tracks the current photo */
  const bts = document.getElementById("gallery");
  const thumb = bts.querySelector(".scrollbar-thumb");
  const btsCarousel = setupCarousel(bts, {
    onIndex: (i, items) => {
      // thumb spans the width of one photo and slides to the current one
      const track = bts.querySelector(".scrollbar");
      const first = items[0].getBoundingClientRect().width;
      const step = items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : first;
      const maxLeft = track.clientWidth - first;
      thumb.style.width = first + "px";
      thumb.style.left = Math.min(step * i, maxLeft) + "px";
    },
  });

  window.addEventListener("resize", () => btsCarousel.go(0));

  /* ---------- Video links: placeholders until real URLs are added ---------- */
  document.querySelectorAll("[data-video]").forEach((el) => {
    if (el.getAttribute("href") === "#") {
      el.addEventListener("click", (e) => e.preventDefault());
    }
  });

  /* ---------- Contact form ---------- */
  const form = document.querySelector(".contact-form");
  const status = form.querySelector(".form-status");
  const select = form.querySelector("select");

  select.addEventListener("change", () => {
    const has = select.value !== "";
    select.classList.toggle("has-value", has);
    select.closest(".field").classList.toggle("has-value", has);
  });

  form.addEventListener("input", (e) => {
    const field = e.target.closest(".field");
    if (field && e.target.checkValidity()) field.classList.remove("is-invalid");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let firstBad = null;
    form.querySelectorAll("input, textarea").forEach((el) => {
      const ok = el.checkValidity() && (!el.required || el.value.trim() !== "");
      el.closest(".field").classList.toggle("is-invalid", !ok);
      if (!ok && !firstBad) firstBad = el;
    });

    if (firstBad) {
      status.textContent = "Please fill in the required fields.";
      status.classList.add("is-error");
      firstBad.focus();
      return;
    }

    const data = new FormData(form);
    const subject = `Website inquiry${data.get("inquiry") ? " — " + data.get("inquiry") : ""}`;
    const body =
      `Name: ${data.get("name")}\n` +
      `Email: ${data.get("email")}\n` +
      `Phone: ${data.get("phone") || "-"}\n` +
      `Inquiry type: ${data.get("inquiry") || "-"}\n\n` +
      `${data.get("message")}`;

    window.location.href =
      "mailto:info@sjkproductionsllc.com?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);

    status.classList.remove("is-error");
    status.textContent = "Thanks! Your email app should open with your message ready to send.";
  });
})();
