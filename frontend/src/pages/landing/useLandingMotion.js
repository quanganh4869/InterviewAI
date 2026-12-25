import { useEffect, useState } from "react";

export function useLandingMotion(links) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const root = document.querySelector(".landing-root");
    if (!root) return;
    const progress = root.querySelector(".reading-progress");
    const sections = links.map(link => root.querySelector(link.href)).filter(Boolean);
    const targets = root.querySelectorAll("main > section:not(#top) h2, .faq, #star .bg-paper, #report .bg-paper, #demo .bg-ink-surface, main > section > .display");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let observer;
    function setup() {
      observer?.disconnect();
      targets.forEach(el => el.classList.remove("before-entry"));
      if (motion.matches || !window.IntersectionObserver) return;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.remove("before-entry");
          observer.unobserve(entry.target);
        }
      }, {rootMargin: "0px 0px -4% 0px"});
      targets.forEach(el => {
        if (el.getBoundingClientRect().top < innerHeight) return;
        el.classList.add("scroll-entry", "before-entry");
        observer.observe(el);
      });
    }
    let frame = 0;
    let last = "";
    function update() {
      frame = 0;
      const height = document.documentElement.scrollHeight - innerHeight;
      const section = sections.find(el => {
        const box = el.getBoundingClientRect();
        const line = Math.min(innerHeight * .32, 240);
        return box.top <= line && box.bottom > line;
      });
      const next = section ? "#" + section.id : "";
      if (next !== last) {
        last = next;
        setActive(next);
      }
      progress.style.transform = "scaleX(" + Math.min(1, Math.max(0, scrollY / Math.max(1, height))) + ")";
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    setup();
    update();
    motion.addEventListener("change", setup);
    window.addEventListener("scroll", schedule, {passive:true});
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      motion.removeEventListener("change", setup);
    };
  }, [links]);
  return active;
}
