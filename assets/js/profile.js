(() => {
  const profile = document.querySelector(".profile-page");
  if (!profile) return;

  // The phone switch reflects the visible theme, including the system default.
  const themeSwitch = document.querySelector("#navbar .profile-theme");
  if (themeSwitch) {
    const root = document.documentElement;
    const syncThemeSwitch = () => {
      const dark = root.dataset.theme === "dark";
      themeSwitch.setAttribute("aria-checked", String(dark));
      themeSwitch.title = dark ? "Switch to light mode" : "Switch to dark mode";
    };
    syncThemeSwitch();
    new MutationObserver(syncThemeSwitch).observe(root, { attributeFilter: ["data-theme"] });
    themeSwitch.addEventListener("click", () => {
      setThemeSetting(root.dataset.theme === "dark" ? "light" : "dark");
    });
  }

  // Keep two complete announcements visible even when the text wraps.
  const list = profile.querySelector("#news-list");
  const rows = list?.querySelectorAll("tr");
  const visible = Number(list?.dataset.visible);
  if (rows && rows.length > visible) {
    const controls = profile.querySelector(".news-controls");
    const [newer, older] = controls.querySelectorAll("button");
    let step = 0;
    function syncControls() {
      newer.disabled = list.scrollTop < 1;
      older.disabled = list.scrollTop + list.clientHeight >= list.scrollHeight - 1;
    }
    function turnPage(direction) {
      const row = Math.round(list.scrollTop / step) + direction * visible;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      list.scrollTo({ top: row * step, behavior: reduced ? "instant" : "smooth" });
    }
    newer.addEventListener("click", () => turnPage(-1));
    older.addEventListener("click", () => turnPage(1));
    controls.hidden = false;
    list.addEventListener("scroll", syncControls, { passive: true });
    function resize() {
      const row = step ? Math.round(list.scrollTop / step) : 0;
      step = rows[0].getBoundingClientRect().height;
      list.style.height = visible * step + "px";
      list.scrollTop = row * step;
      syncControls();
    }
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(rows[0]);
    else window.addEventListener("resize", resize);
  }

  const wechat = profile.querySelector("#WeChatBtn");
  const qr = profile.querySelector("#WeChatMod");
  if (wechat && qr) {
    wechat.tabIndex = 0;
    wechat.setAttribute("role", "button");
    wechat.setAttribute("aria-controls", "WeChatMod");
    wechat.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        wechat.click();
      }
    });
    profile.querySelector(".wechat-link")?.addEventListener("click", () => wechat.click());
  }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (qr) qr.style.display = "none";
  });
})();
