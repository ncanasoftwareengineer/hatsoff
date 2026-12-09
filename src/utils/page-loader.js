(function () {
  const overlayId = "gonotb-page-loader";
  if (document.getElementById(overlayId)) return;

  const overlay = document.createElement("div");
  overlay.id = overlayId;
  overlay.setAttribute("aria-live", "polite");
  overlay.setAttribute("aria-busy", "true");

  const stripLinkPreview = () => {
    document.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("#") || link.dataset.gonotbProtected === "true") {
        return;
      }

      if (!link.dataset.gonotbOriginalHref) {
        link.dataset.gonotbOriginalHref = href;
      }

      link.addEventListener("mouseenter", () => {
        if (link.getAttribute("href") !== "#") {
          link.setAttribute("href", "#");
        }
        window.status = "";
      }, { once: false });

      link.addEventListener("click", (event) => {
        const target = link.getAttribute("target");
        const originalHref = link.dataset.gonotbOriginalHref;
        if (!originalHref) return;

        event.preventDefault();
        if (target === "_blank") {
          window.open(originalHref, "_blank", "noopener,noreferrer");
        } else {
          window.location.assign(originalHref);
        }
      });

      link.dataset.gonotbProtected = "true";
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", stripLinkPreview, { once: true });
  } else {
    stripLinkPreview();
  }

  overlay.innerHTML = `
    <div class="page-loader-shell">
      <div class="page-loader-logo-wrap">
        <img class="page-loader-logo" src="./src/images/logo.webp" alt="GoNotB logo" />
      </div>
      <div class="page-loader-ring"></div>
      <div class="page-loader-text">Loading GoNotB</div>
      <div class="page-loader-dots" aria-hidden="true">
        <span></span><span></span><span></span>
      </div>
    </div>
  `;

  const style = document.createElement("style");
  style.textContent = `
    #${overlayId} {
      position: fixed;
      inset: 0;
      z-index: 99999;
      display: grid;
      place-items: center;
      background:
        radial-gradient(circle at top left, rgba(79, 70, 229, 0.28), transparent 28%),
        linear-gradient(135deg, #030712 0%, #07111f 36%, #0d152d 100%);
      color: #f8fafc;
      transition: opacity 260ms ease, visibility 260ms ease;
      pointer-events: none;
    }
    #${overlayId}.is-hidden {
      opacity: 0;
      visibility: hidden;
    }
    #${overlayId} .page-loader-shell {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      text-align: center;
    }
    #${overlayId} .page-loader-logo-wrap {
      width: 78px;
      height: 78px;
      border-radius: 24px;
      display: grid;
      place-items: center;
      background: linear-gradient(135deg, rgba(79,70,229,0.24), rgba(6,182,212,0.16));
      border: 1px solid rgba(255,255,255,0.16);
      box-shadow: 0 20px 40px rgba(2, 6, 23, 0.35);
      backdrop-filter: blur(12px);
    }
    #${overlayId} .page-loader-logo {
      width: 42px;
      height: 42px;
      border-radius: 14px;
      object-fit: cover;
    }
    #${overlayId} .page-loader-ring {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      border: 3px solid rgba(255,255,255,0.16);
      border-top-color: #7c3aed;
      border-right-color: #06b6d4;
      animation: gonotb-spin 900ms linear infinite;
      box-shadow: 0 0 32px rgba(6, 182, 212, 0.22);
    }
    #${overlayId} .page-loader-text {
      font-size: 0.95rem;
      font-weight: 700;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: rgba(248, 250, 252, 0.92);
    }
    #${overlayId} .page-loader-dots {
      display: flex;
      gap: 6px;
    }
    #${overlayId} .page-loader-dots span {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: linear-gradient(135deg, #7c3aed, #06b6d4);
      animation: gonotb-bounce 1s ease-in-out infinite;
    }
    #${overlayId} .page-loader-dots span:nth-child(2) { animation-delay: 0.15s; }
    #${overlayId} .page-loader-dots span:nth-child(3) { animation-delay: 0.3s; }
    @keyframes gonotb-spin {
      to { transform: rotate(360deg); }
    }
    @keyframes gonotb-bounce {
      0%, 80%, 100% { transform: translateY(0); opacity: 0.55; }
      40% { transform: translateY(-6px); opacity: 1; }
    }
  `;

  document.head.appendChild(style);
  document.body.appendChild(overlay);

  const hideLoader = () => {
    overlay.classList.add("is-hidden");
    window.setTimeout(() => overlay.remove(), 280);
  };

  if (document.readyState === "complete") {
    window.setTimeout(hideLoader, 400);
  } else {
    window.addEventListener("load", () => {
      window.setTimeout(hideLoader, 220);
    }, { once: true });
  }
})();
