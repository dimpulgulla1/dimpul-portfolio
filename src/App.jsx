import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import ChromeScene from "./ChromeScene";
import PortfolioHub from "./PortfolioHub";
import "./PortfolioProjects.css";
import "./ReturnOverlay.css";

const HOME_ITEMS = ".hero-content, .site-header, .site-footer";

export default function App() {
  const hubRef = useRef(null);
  const artRef = useRef(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const timelineRef = useRef(null);
  const morphProgress = useRef({ value: 0 });
  const busyRef = useRef(false);
  const [mode, setMode] = useState("home");

  const reduceMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    gsap.set(hubRef.current, { autoAlpha: 0 });
    if (reduceMotion()) return;

    const intro = gsap.context(() => {
      gsap.fromTo(
        ".hero-title",
        { opacity: 0, y: 45 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out" }
      );
      gsap.fromTo(
        ".reveal-ui",
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: "power3.out",
        }
      );
    });

    return () => {
      intro.revert();
      timelineRef.current?.kill();
    };
  }, []);

  const stopAnimations = () => {
    timelineRef.current?.kill();
    gsap.killTweensOf([
      ".hero-title",
      ".reveal-ui",
      ".hero-content",
      ".site-header",
      ".site-footer",
    ]);
  };

  const finishPortfolio = () => {
    morphProgress.current.value = 1;
    gsap.set(hubRef.current, { autoAlpha: 1 });
    gsap.set(HOME_ITEMS, { opacity: 0 });
    busyRef.current = false;
    setMode("hub");
  };

  const finishHome = () => {
    morphProgress.current.value = 0;
    setDetailOpen(false);
    gsap.set(hubRef.current, { autoAlpha: 0 });
    gsap.set(HOME_ITEMS, { opacity: 1, clearProps: "transform" });
    gsap.set(
      ".hero-title, .welcome-text, .hero-description, .connect-button",
      { opacity: 1, clearProps: "transform" }
    );
    busyRef.current = false;
    setMode("home");
  };

  const viewMyWork = () => {
    if (busyRef.current || mode !== "home") return;
    busyRef.current = true;
    stopAnimations();

    if (reduceMotion()) {
      finishPortfolio();
      return;
    }

    setMode("enter");
    gsap.set(hubRef.current, { autoAlpha: 0 });
    // Keep the original home-to-particles motion, without a page jump.
    const tl = gsap.timeline({ onComplete: finishPortfolio });
    timelineRef.current = tl;

    tl.to(HOME_ITEMS, {
      opacity: 0,
      duration: 0.42,
      ease: "power2.inOut",
    }, 0);

    tl.to(morphProgress.current, {
      value: 0.68,
      duration: 0.95,
      ease: "power2.inOut",
    }, 0.05);

    tl.set(hubRef.current, { visibility: "visible" }, 0.88);
    tl.to(hubRef.current, {
      opacity: 1,
      duration: 0.68,
      ease: "power2.inOut",
    }, 0.88);

    tl.to(morphProgress.current, {
      value: 1,
      duration: 0.75,
      ease: "power2.inOut",
    }, 0.91);
  };

  const backToHome = () => {
    if (busyRef.current || mode !== "hub" || detailOpen) return;
    busyRef.current = true;
    stopAnimations();

    if (reduceMotion()) {
      finishHome();
      return;
    }

    setMode("exit");
    gsap.set(HOME_ITEMS, { opacity: 0 });
    gsap.set(
      ".hero-title, .welcome-text, .hero-description, .connect-button",
      { opacity: 0 }
    );

    const tl = gsap.timeline({ onComplete: finishHome });
    timelineRef.current = tl;

    // Portfolio disappears while blue particles reappear.
    tl.to(hubRef.current, {
      opacity: 0,
      duration: 0.55,
      ease: "power2.inOut",
    }, 0);
    tl.to(morphProgress.current, {
      value: 0.68,
      duration: 0.64,
      ease: "power2.inOut",
    }, 0.05);
    tl.set(hubRef.current, { visibility: "hidden" }, 0.56);

    // Particles become the original chrome sculpture again.
    tl.to(morphProgress.current, {
      value: 0,
      duration: 0.8,
      ease: "power3.out",
    }, 0.65);

    // Name stays in front of the sculpture; no z-index switch mid-fade.
    tl.set(".hero-content", { opacity: 1 }, 1.13);
    tl.fromTo(".hero-title", {
      opacity: 0,
      y: 18,
    }, {
      opacity: 1,
      y: 0,
      duration: 0.58,
      ease: "power3.out",
      immediateRender: false,
    }, 1.16);
    tl.to(".welcome-text, .hero-description, .connect-button", {
      opacity: 1,
      duration: 0.44,
      ease: "power2.out",
    }, 1.27);
    tl.to(".site-header, .site-footer", {
      opacity: 1,
      duration: 0.5,
      ease: "power2.out",
    }, 1.30);
  };

  return (
    <div className="dg-seamless-root">
      {/* A single, continuously mounted Three.js canvas. */}
      <ChromeScene
        morphProgress={morphProgress}
        targetRef={artRef}
        mode={detailOpen ? "detail" : mode}
      />

      <main
        id="hero"
        className="portfolio-hero"
        style={{
          zIndex: mode === "enter" || mode === "exit" ? 40 : 1,
          background: "transparent",
        }}
      >
        <header className="site-header reveal-ui">
          <a href="#hero" className="site-brand">DG<span>.</span></a>
          <a href="mailto:dimpulgulla1@gmail.com" className="header-contact">
            CONTACT ↗
          </a>
        </header>

        <div className="hero-content">
          <p className="welcome-text reveal-ui">WELCOME TO MY WORLD</p>
          <h1 className="hero-title">DIMPUL<br /><span>GULLA.</span></h1>
          <p className="hero-description reveal-ui">
            Software Developer • QA • AI Evaluation
          </p>
          <button
            type="button"
            className="connect-button reveal-ui"
            onClick={viewMyWork}
            disabled={mode !== "home"}
          >
            VIEW MY WORK <span>↗</span>
          </button>
        </div>

        <footer className="site-footer reveal-ui">
          <div className="footer-status">
            <span className="status-dot" />
            BUILT WITH CURIOSITY
          </div>
          <span className="footer-hint">MOVE YOUR CURSOR TO EXPLORE</span>
        </footer>
      </main>

      <PortfolioHub
        hubRef={hubRef}
        active={mode === "hub"}
        artRef={artRef}
        onDetailChange={setDetailOpen}
        onClose={backToHome}
      />
    </div>
  );
}
