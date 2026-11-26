// nav.js — shared sidebar navigation
// Include this in every page with: <script src="nav.js"></script>
// Add a <div id="nav-root"></div> where you want the sidebar to appear.
//
// Desktop: the « button collapses the sidebar to a thin rail (remembered between visits).
// Phones (≤760px): the sidebar is hidden behind a ☰ button and slides over the page.

(function () {
  const links = [
    { label: "Home",     href: "index.html" },
    { label: "Survivor Log", href: "survivor.html" },
    { label: "Survivor Characters", href: "cast.html" },
    { label: "Advent Calbumdar", href: "advent.html" },
    // Additions go here
  ];

  const currentFile = window.location.pathname.split("/").pop() || "index.html";
  const STORAGE_KEY = "ob-nav-collapsed";
  const MOBILE = "(max-width: 760px)";

  const navHTML = `
    <style>
      /* ── Shared sidebar styles ── */
      #nav-root {
        font-family: 'DM Sans', sans-serif;
      }
      .ob-sidebar {
        height: 100vh;
        width: 210px;
        background-color: #1a1a1a;
        color: #fff;
        display: flex;
        flex-direction: column;
        padding: 28px 20px;
        position: sticky;
        top: 0;
        box-sizing: border-box;
        flex-shrink: 0;
        border-right: 1px solid #2a2a2a;
        overflow: hidden;
        transition: width 0.2s ease, padding 0.2s ease;
      }
      .ob-sidebar-inner {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-width: 170px;
        transition: opacity 0.15s ease;
      }
      .ob-sidebar-name {
        font-family: 'Libre Baskerville', serif;
        font-size: 1rem;
        font-weight: 700;
        letter-spacing: -0.2px;
        margin: 0 0 6px;
        color: #fff;
      }
      .ob-sidebar-sub {
        font-size: 0.72rem;
        color: #666;
        margin: 0 0 32px;
        font-weight: 300;
        letter-spacing: 0.02em;
      }
      .ob-nav-links {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .ob-nav-link {
        color: #888;
        text-decoration: none;
        padding: 8px 10px;
        display: block;
        font-size: 0.85rem;
        border-radius: 4px;
        transition: color 0.15s ease, background 0.15s ease;
        font-weight: 300;
        letter-spacing: 0.01em;
      }
      .ob-nav-link:hover {
        color: #fff;
        background: #2a2a2a;
      }
      .ob-nav-link.active {
        color: #fff;
        background: #2a2a2a;
        font-weight: 400;
      }
      .ob-sidebar-footer {
        margin-top: auto;
        font-size: 0.68rem;
        color: #444;
        font-weight: 300;
      }

      /* Toggle buttons */
      .ob-toggle {
        all: unset;
        box-sizing: border-box;
        cursor: pointer;
        width: 32px;
        height: 32px;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #888;
        font-size: 1rem;
        line-height: 1;
        transition: color 0.15s ease, background 0.15s ease;
      }
      .ob-toggle:hover { color: #fff; background: #2a2a2a; }
      .ob-toggle:focus-visible { outline: 2px solid #888; outline-offset: 2px; }
      .ob-collapse {
        position: absolute;
        top: 22px;
        right: 10px;
      }
      .ob-menu-btn { display: none; }
      .ob-backdrop { display: none; }

      /* Desktop collapsed: thin rail with just the expand button */
      #nav-root.ob-collapsed .ob-sidebar { width: 52px; padding: 28px 10px; }
      #nav-root.ob-collapsed .ob-sidebar-inner { opacity: 0; visibility: hidden; }
      #nav-root.ob-collapsed .ob-collapse { right: 10px; transform: rotate(180deg); }

      /* Phones: off-canvas drawer */
      @media ${MOBILE} {
        #nav-root { width: 0; }
        .ob-sidebar,
        #nav-root.ob-collapsed .ob-sidebar {
          position: fixed;
          left: 0;
          top: 0;
          z-index: 1000;
          width: 240px;
          padding: 28px 20px;
          transform: translateX(-100%);
          transition: transform 0.25s ease;
        }
        #nav-root.ob-collapsed .ob-sidebar-inner { opacity: 1; visibility: visible; }
        #nav-root.ob-open .ob-sidebar { transform: none; box-shadow: 0 0 40px rgba(0,0,0,0.4); }
        .ob-collapse,
        #nav-root.ob-collapsed .ob-collapse { transform: none; }
        .ob-menu-btn {
          display: flex;
          position: fixed;
          top: 12px;
          left: 12px;
          z-index: 999;
          width: 40px;
          height: 40px;
          background: #1a1a1a;
          color: #fff;
          font-size: 1.1rem;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        }
        .ob-menu-btn:hover { background: #2a2a2a; }
        .ob-backdrop {
          display: block;
          position: fixed;
          inset: 0;
          z-index: 998;
          background: rgba(0,0,0,0.4);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.25s ease;
        }
        #nav-root.ob-open .ob-backdrop { opacity: 1; pointer-events: auto; }
      }

      @media (prefers-reduced-motion: reduce) {
        .ob-sidebar, .ob-sidebar-inner, .ob-backdrop { transition: none !important; }
      }
    </style>
    <button class="ob-toggle ob-menu-btn" aria-label="Open menu" aria-expanded="false">☰</button>
    <div class="ob-backdrop"></div>
    <nav class="ob-sidebar" id="ob-sidebar">
      <button class="ob-toggle ob-collapse" aria-controls="ob-sidebar"></button>
      <div class="ob-sidebar-inner">
        <p class="ob-sidebar-name">Oliver Beeby</p>
        <p class="ob-sidebar-sub">Howdy</p>
        <div class="ob-nav-links">
          ${links.map(l => `
            <a href="${l.href}"
               class="ob-nav-link${currentFile === l.href || (currentFile === '' && l.href === 'index.html') ? ' active' : ''}">
              ${l.label}
            </a>
          `).join('')}
        </div>
        <div class="ob-sidebar-footer">oliverbeeby.github.io</div>
      </div>
    </nav>
  `;

  const root = document.getElementById("nav-root");
  if (!root) return;

  // Apply the saved state before rendering so there's no flash of the wrong width.
  let collapsed = false;
  try { collapsed = localStorage.getItem(STORAGE_KEY) === "1"; } catch (e) {}
  root.classList.toggle("ob-collapsed", collapsed);
  root.innerHTML = navHTML;

  const mq = window.matchMedia(MOBILE);
  const menuBtn = root.querySelector(".ob-menu-btn");
  const collapseBtn = root.querySelector(".ob-collapse");
  const backdrop = root.querySelector(".ob-backdrop");

  function syncLabels() {
    if (mq.matches) {
      collapseBtn.textContent = "×";
      collapseBtn.setAttribute("aria-label", "Close menu");
      collapseBtn.setAttribute("aria-expanded", String(root.classList.contains("ob-open")));
    } else {
      collapseBtn.textContent = "«";
      collapseBtn.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
      collapseBtn.setAttribute("aria-expanded", String(!collapsed));
    }
    menuBtn.setAttribute("aria-expanded", String(root.classList.contains("ob-open")));
  }

  function setDrawer(open) {
    root.classList.toggle("ob-open", open);
    syncLabels();
  }

  menuBtn.addEventListener("click", () => setDrawer(true));
  backdrop.addEventListener("click", () => setDrawer(false));
  collapseBtn.addEventListener("click", () => {
    if (mq.matches) return setDrawer(false);
    collapsed = !collapsed;
    root.classList.toggle("ob-collapsed", collapsed);
    try { localStorage.setItem(STORAGE_KEY, collapsed ? "1" : "0"); } catch (e) {}
    syncLabels();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && root.classList.contains("ob-open")) setDrawer(false);
  });
  mq.addEventListener("change", () => setDrawer(false));

  syncLabels();
})();
