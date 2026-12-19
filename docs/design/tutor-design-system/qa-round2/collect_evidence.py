"""Visual / a11y / perf evidence for ai-tutor #35 head (local prod on :3103)."""
from __future__ import annotations

import json
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

OUT = Path("/workspace/tutor-dobeu/design-system/qa-round2")
OUT.mkdir(parents=True, exist_ok=True)
BASE = "http://127.0.0.1:3103"
AXE = Path("/tmp/vendor/axe.min.js").read_text()
NOTES = []

def clear_consent(page):
    page.evaluate("document.cookie = 'dobeu_cookie_consent=; max-age=0; path=/'")

def open_path(page, path="/"):
    page.goto(f"{BASE}{path}", wait_until="load", timeout=25000)
    clear_consent(page)
    page.reload(wait_until="load")
    page.wait_for_timeout(400)

def shot(page, name):
    path = OUT / name
    page.screenshot(path=str(path), full_page=False)
    print("shot", path)
    return path

def has_hscroll(page):
    return page.evaluate("() => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth})")

def lcp_info(page):
    return page.evaluate("""() => {
      const entries = performance.getEntriesByType('largest-contentful-paint');
      const last = entries[entries.length - 1];
      if (!last) return null;
      const el = last.element;
      return {
        startTime: last.startTime,
        size: last.size,
        tag: el && el.tagName,
        id: el && el.id,
        text: el && (el.innerText || '').slice(0, 80),
        isH1: !!(el && el.closest('h1') || (el && el.tagName === 'H1')),
      };
    }""")

def cls_value(page):
    return page.evaluate("""() => {
      let cls = 0;
      const entries = performance.getEntriesByType('layout-shift');
      for (const e of entries) {
        if (!e.hadRecentInput) cls += e.value;
      }
      return cls;
    }""")

def run_axe(page, label):
    page.add_script_tag(content=AXE)
    result = page.evaluate("""async () => {
      const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
      const serious = r.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
      return {
        url: location.pathname,
        violations: [{id: v.id, impact: v.impact, description: v.description, nodes: v.nodes.length} for v in r.violations],
        seriousOrCritical: serious.length,
        passes: r.passes.length,
      };
    }""")
    # above used invalid python-in-js; fix below if needed
    return result

def run_axe2(page):
    page.add_script_tag(content=AXE)
    return page.evaluate("""async () => {
      const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
      const serious = r.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
      return {
        url: location.pathname + location.hash,
        violations: r.violations.map(v => ({id: v.id, impact: v.impact, description: v.description, nodes: v.nodes.length, help: v.help})),
        seriousOrCritical: serious.length,
        passes: r.passes.length,
      };
    }""")

def animated_props(page):
    return page.evaluate("""async () => {
      const found = new Set();
      const sample = () => {
        for (const el of document.querySelectorAll('.lp *, .cookie-banner, .cookie-banner *')) {
          const anims = el.getAnimations ? el.getAnimations() : [];
          for (const anim of anims) {
            const effect = anim.effect;
            const kfs = effect && effect.getKeyframes ? effect.getKeyframes() : [];
            for (const frame of kfs) {
              for (const key of Object.keys(frame)) {
                if (key === 'offset' || key === 'easing' || key === 'composite') continue;
                found.add(key);
              }
            }
          }
        }
      };
      sample();
      window.scrollTo(0, 500);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      sample();
      const cta = document.querySelector('.lp .cta');
      if (cta) cta.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
      await new Promise(r => setTimeout(r, 250));
      sample();
      return [...found].sort();
    }""")

def checkbox_size(page):
    return page.evaluate("""() => {
      const el = document.querySelector('#agree');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {width: r.width, height: r.height, passes: r.width >= 44 && r.height >= 44};
    }""")

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--disable-dev-shm-usage"])

    report = {"head": "b6d53681c2027c05b95227fb35352b647b688164", "pages": {}, "shots": []}

    # --- 1440 landing: LCP, CLS, mid-hero, book, focus, axe ---
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
    page = ctx.new_page()
    open_path(page, "/")
    page.wait_for_timeout(1000)
    report["lcp_1440"] = lcp_info(page)
    shot(page, "desktop-1440-hero-top.png")
    # mid-hero: scroll through the 185vh track
    mid = page.evaluate("() => { const h = document.getElementById('hero'); return h ? h.getBoundingClientRect().height + window.scrollY : 800; }")
    # discs travelling ~40% of hero
    page.evaluate("y => window.scrollTo(0, y)", mid * 0.35)
    page.wait_for_timeout(500)
    shot(page, "desktop-1440-mid-hero-travel.png")
    page.evaluate("y => window.scrollTo(0, y)", mid * 0.85)
    page.wait_for_timeout(500)
    shot(page, "desktop-1440-mid-hero-station4.png")
    report["cls_after_hero_scroll_1440"] = cls_value(page)
    # book + banner + checkbox + focus
    page.locator("#book").scroll_into_view_if_needed()
    page.evaluate("""() => {
      const agree = document.querySelector('#f-agree') || document.querySelector('#agree');
      const y = agree.getBoundingClientRect().top + window.scrollY - 24;
      window.scrollTo(0, Math.max(0, y));
    }""")
    page.wait_for_timeout(200)
    report["checkbox_1440"] = checkbox_size(page)
    shot(page, "desktop-1440-book-form.png")
    page.locator("#agree").focus()
    shot(page, "desktop-1440-focus-agree.png")
    page.locator("#pay").focus()
    shot(page, "desktop-1440-focus-pay.png")
    report["axe_1440_home"] = run_axe2(page)
    report["anim_props_1440"] = animated_props(page)

    # request-received + 404
    open_path(page, "/request-received")
    shot(page, "desktop-1440-request-received.png")
    report["axe_1440_request_received"] = run_axe2(page)
    open_path(page, "/this-page-does-not-exist-qa")
    shot(page, "desktop-1440-404.png")
    report["axe_1440_404"] = run_axe2(page)
    ctx.close()

    # --- 390 ---
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    page = ctx.new_page()
    open_path(page, "/")
    page.wait_for_timeout(1000)
    report["lcp_390"] = lcp_info(page)
    shot(page, "mobile-390-hero-top.png")
    # mid flow
    page.evaluate("() => { const f = document.getElementById('flow'); if (f) f.scrollIntoView({block:'center'}); }")
    page.wait_for_timeout(400)
    shot(page, "mobile-390-mid-hero-travel.png")
    page.evaluate("() => { const f = document.getElementById('flow'); if (f) window.scrollBy(0, f.getBoundingClientRect().height * 0.7); }")
    page.wait_for_timeout(400)
    shot(page, "mobile-390-mid-hero-station4.png")
    report["cls_after_hero_scroll_390"] = cls_value(page)
    page.evaluate("""() => {
      const agree = document.querySelector('#f-agree') || document.querySelector('#agree');
      const y = agree.getBoundingClientRect().top + window.scrollY - 16;
      window.scrollTo(0, Math.max(0, y));
    }""")
    page.wait_for_timeout(200)
    report["checkbox_390"] = checkbox_size(page)
    # banner metrics
    report["banner_390"] = page.evaluate("""() => {
      const b = document.querySelector('[data-testid=cookie-banner]');
      const r = b.getBoundingClientRect();
      const accept = [...document.querySelectorAll('button')].find(el => el.textContent.trim() === 'Accept all');
      const abg = accept && getComputedStyle(accept).backgroundColor;
      const lines = accept && accept.getClientRects().length;
      const agree = document.querySelector('#f-agree');
      const price = document.querySelector('#price-line');
      const pay = document.querySelector('#pay');
      const clear = (el) => {
        const x = el.getBoundingClientRect();
        return x.top >= 0 && x.bottom <= r.top + 0.5;
      };
      return {h: r.height, acceptBg: abg, acceptLines: lines, clearAgree: clear(agree), clearPrice: clear(price), clearPay: clear(pay)};
    }""")
    shot(page, "mobile-390-book-form.png")
    page.locator("#agree").focus()
    shot(page, "mobile-390-focus-agree.png")
    page.locator("#pay").focus()
    shot(page, "mobile-390-focus-pay.png")
    report["axe_390_home"] = run_axe2(page)

    open_path(page, "/request-received")
    shot(page, "mobile-390-request-received-banner.png")
    report["axe_390_request_received"] = run_axe2(page)
    open_path(page, "/this-page-does-not-exist-qa")
    shot(page, "mobile-390-404-banner.png")
    report["axe_390_404"] = run_axe2(page)
    ctx.close()

    # --- 320 and 200% text ---
    for width, height, dpr, name in [(320, 700, 2, "320px")]:
        ctx = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=dpr)
        page = ctx.new_page()
        open_path(page, "/")
        page.wait_for_timeout(400)
        report[f"hscroll_{name}"] = has_hscroll(page)
        shot(page, f"home-{name}.png")
        page.evaluate("""() => {
          const agree = document.querySelector('#f-agree');
          if (agree) window.scrollTo(0, agree.getBoundingClientRect().top + window.scrollY - 8);
        }""")
        shot(page, f"book-{name}.png")
        ctx.close()

    for width, height, dpr, label in [(1440, 900, 1, "1440-200pct"), (390, 844, 2, "390-200pct")]:
        ctx = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=dpr)
        page = ctx.new_page()
        open_path(page, "/")
        page.add_style_tag(content="html { font-size: 200% !important; }")
        page.wait_for_timeout(300)
        report[f"hscroll_{label}"] = has_hscroll(page)
        shot(page, f"home-{label}.png")
        page.evaluate("""() => {
          const agree = document.querySelector('#f-agree');
          if (agree) window.scrollTo(0, agree.getBoundingClientRect().top + window.scrollY - 8);
        }""")
        shot(page, f"book-{label}.png")
        ctx.close()

    # --- INP-ish: hero CTA + form field ---
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    page = ctx.new_page()
    open_path(page, "/")
    page.evaluate("""() => {
      window.__inp = [];
      const po = new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          window.__inp.push({name: e.name, duration: e.duration, startTime: e.startTime, processingStart: e.processingStart, processingEnd: e.processingEnd, inputDelay: e.processingStart - e.startTime, inputType: e.name});
        }
      });
      try { po.observe({ type: 'event', buffered: true, durationThreshold: 0 }); } catch (e) {}
    }""")
    page.locator(".lp .cta").first.click()
    page.wait_for_timeout(200)
    if page.locator('input[name=name]').count():
        page.locator('input[name=name]').click()
        page.locator('input[name=name]').type("Jeremy Williams", delay=20)
        page.locator('input[name=email]').click()
        page.locator('input[name=email]').type("jeremyw@dobeu.net", delay=20)
    page.wait_for_timeout(400)
    report["event_timing_390"] = page.evaluate("() => window.__inp")
    durations = [e["duration"] for e in report["event_timing_390"] or []]
    report["inp_max_ms"] = max(durations) if durations else None
    shot(page, "mobile-390-inp-form.png")
    ctx.close()

    # try to open error UI if a dedicated path exists — otherwise note
    report["error_page"] = "no public error URL; app/error.tsx exists as the App Router error UI. Not exercised in this run."

    (OUT / "evidence.json").write_text(json.dumps(report, indent=2))
    print("WROTE", OUT / "evidence.json")
    browser.close()
