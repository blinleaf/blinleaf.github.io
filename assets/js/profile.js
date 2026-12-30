(() => {
  const profile = document.querySelector(".profile-page");
  if (!profile) return;

  // Keep two complete announcements visible even when the text wraps.
  const list = profile.querySelector("#news-list");
  const rows = list?.querySelectorAll("tr");
  const visible = Number(list?.dataset.visible);
  if (rows && rows.length > visible) {
    let step = 0;
    function resize() {
      const row = step ? Math.round(list.scrollTop / step) : 0;
      step = rows[0].getBoundingClientRect().height;
      list.style.height = visible * step + "px";
      list.scrollTop = row * step;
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
