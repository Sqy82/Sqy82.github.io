(function () {
  "use strict";

  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 移动端导航 ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("siteNav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- 顶栏下滑阴影 ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 背景水光跟随 ---------- */
  if (finePointer && !reduceMotion) {
    var rootStyle = document.documentElement.style;
    var pendingMove = false;
    var lastX = 0;
    var lastY = 0;

    window.addEventListener(
      "pointermove",
      function (e) {
        lastX = (e.clientX / window.innerWidth) * 100;
        lastY = (e.clientY / window.innerHeight) * 100;

        if (pendingMove) return;
        pendingMove = true;

        window.requestAnimationFrame(function () {
          rootStyle.setProperty("--mx", lastX + "%");
          rootStyle.setProperty("--my", lastY + "%");
          pendingMove = false;
        });
      },
      { passive: true }
    );
  }

  /* ---------- 蜻蜓点水：光标与涟漪 ---------- */
  if (finePointer && !reduceMotion) {
    var dot = document.createElement("div");
    var ring = document.createElement("div");
    dot.className = "cursor-dot";
    ring.className = "cursor-ring";
    dot.setAttribute("aria-hidden", "true");
    ring.setAttribute("aria-hidden", "true");
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    var dotX = 0;
    var dotY = 0;
    var ringX = 0;
    var ringY = 0;
    var targetX = 0;
    var targetY = 0;
    var hasPointer = false;

    var interactiveSelector = "a, button, .card, .chip, .placeholder, .plan-card";

    window.addEventListener(
      "pointermove",
      function (e) {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!hasPointer) {
          hasPointer = true;
          dotX = ringX = targetX;
          dotY = ringY = targetY;
          document.body.classList.add("cursor-ready");
        }

        var overInteractive = e.target.closest && e.target.closest(interactiveSelector);
        dot.classList.toggle("is-hover", Boolean(overInteractive));
        ring.classList.toggle("is-hover", Boolean(overInteractive));
      },
      { passive: true }
    );

    window.addEventListener("pointerleave", function () {
      document.body.classList.remove("cursor-ready");
    });

    window.addEventListener("pointerenter", function () {
      if (hasPointer) document.body.classList.add("cursor-ready");
    });

    window.addEventListener("click", function (e) {
      var first = document.createElement("span");
      var second = document.createElement("span");
      first.className = "ripple";
      second.className = "ripple ripple-2";
      [first, second].forEach(function (node) {
        node.style.left = e.clientX + "px";
        node.style.top = e.clientY + "px";
        document.body.appendChild(node);
        window.setTimeout(function () {
          node.remove();
        }, 1200);
      });
    });

    var animateCursor = function () {
      dotX += (targetX - dotX) * 0.35;
      dotY += (targetY - dotY) * 0.35;
      ringX += (targetX - ringX) * 0.12;
      ringY += (targetY - ringY) * 0.12;

      dot.style.transform =
        "translate(" + dotX + "px, " + dotY + "px) translate(-50%, -50%)";
      ring.style.transform =
        "translate(" + ringX + "px, " + ringY + "px) translate(-50%, -50%)";

      window.requestAnimationFrame(animateCursor);
    };
    window.requestAnimationFrame(animateCursor);
  }

  /* ---------- 滚动入场 ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  if (revealItems.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach(function (item) {
        item.classList.add("in");
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealItems.forEach(function (item) {
        observer.observe(item);
      });
    }
  }

  /* ---------- 诗稿大图 ---------- */
  var lightbox = document.getElementById("poemLightbox");
  var lightboxImage = document.getElementById("poemLightboxImage");
  var lightboxCaption = document.getElementById("poemLightboxCaption");
  var lightboxLink = document.getElementById("poemOriginalLink");

  if (lightbox && lightboxImage) {
    var closeButton = lightbox.querySelector(".lightbox-close");
    var lastFocus = null;

    var closeLightbox = function () {
      lightbox.hidden = true;
      document.body.style.overflow = "";
      lightboxImage.removeAttribute("src");
      if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus();
      }
    };

    var openLightbox = function (card) {
      var image = card.querySelector("img");
      var titleElement = card.querySelector(".poem-meta strong");
      var title = titleElement
        ? titleElement.textContent.trim()
        : image
        ? image.alt
        : "";

      lastFocus = card;
      lightboxImage.src = card.getAttribute("href");
      lightboxImage.alt = image ? image.alt : title;
      lightboxCaption.textContent = title;
      lightboxLink.href = card.getAttribute("href");
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      closeButton.focus();
    };

    document.querySelectorAll(".poem-card").forEach(function (card) {
      var startX = 0;
      var startY = 0;

      card.addEventListener("pointerdown", function (event) {
        startX = event.clientX;
        startY = event.clientY;
      });

      card.addEventListener("click", function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return;
        }
        if (
          Math.abs(event.clientX - startX) > 12 ||
          Math.abs(event.clientY - startY) > 12
        ) {
          return;
        }
        event.preventDefault();
        openLightbox(card);
      });
    });

    closeButton.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }
})();
