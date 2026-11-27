import { useEffect, useRef, useState } from "react";
import "./PortfolioHub.css";

// These are the project names supplied for public portfolio display.
// Descriptions are intentionally omitted until their approved details are available.
const professionalProjects = [
  "G-health", "GAB", "Blaze", "Pay Phone", "Cold play",
  "Multi model", "Symbiote", "Waymo pilot", "Navarasa",
  "Concierge", "Beatles", "Bluedog", "Bumblebee",
  "Sepia", "RLHF Workshop",
];

const personalProjects = [
  {
    name: "AI Voice Assistant",
    category: "AI / VOICE",
    detail: "A personal exploration of conversational AI and voice-based interaction.",
    chips: ["Conversational AI", "Voice Interaction"],
  },
  {
    name: "Interactive 3D Portfolio",
    category: "WEB / CREATIVE DEVELOPMENT",
    detail: "This responsive portfolio, featuring a reflective 3D sculpture and particle transitions.",
    chips: ["React", "Three.js", "GSAP", "Vite"],
  },
];

const skillGroups = [
  { title: "Programming", number: "01", skills: ["Java", "Python", "JavaScript", "SQL", "Shell Scripting"] },
  { title: "Web & Creative Development", number: "02", skills: ["HTML5", "CSS3", "React", "Three.js", "GSAP", "Responsive Design"] },
  { title: "Software Quality Assurance", number: "03", skills: ["Manual Testing", "Test Cases", "Bug Reporting", "SDLC", "STLC", "Quality Auditing"] },
  { title: "AI Evaluation & QA", number: "04", skills: ["AI Model Evaluation", "Response Validation", "Rubric-Based Review", "Evidence Verification", "Error Analysis", "Data Annotation"] },
  { title: "Task Packaging", number: "05", skills: ["ANED Coding QA", "Generalist Task Packaging", "Quality Checks", "Review Documentation"] },
  { title: "Analytics & Developer Tools", number: "06", skills: ["Power BI", "Microsoft Excel", "Git", "GitHub", "VS Code", "IntelliJ IDEA"] },
];

// Subtle ambient particles around the shared chrome sculpture.
const ambientParticles = Array.from({ length: 44 }, (_, i) => {
  const angle = i * 2.3999632297;
  const radius = 24 + Math.sqrt((i + .5) / 44) * 25;
  return {
    id: i,
    style: {
      left: `${50 + Math.cos(angle) * radius}%`,
      top: `${50 + Math.sin(angle) * radius}%`,
      "--delay": `${-(i % 13) * .4}s`,
      "--size": `${i % 6 === 0 ? 4 : 2}px`,
    },
  };
});

function SectionHeading({ kicker, title, children }) {
  return (
    <div className="hub-section-heading">
      <span className="hub-kicker">{kicker}</span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}

export default function PortfolioHub({ onClose, hubRef, artRef, active, onDetailChange }) {
  const closeRef = useRef(null);
  const scrollRef = useRef(null);
  const [filter, setFilter] = useState("all");
  const [selectedProject, setSelectedProject] = useState(null);

  const openProject = (name) => {
    setSelectedProject(name);
    onDetailChange?.(true);
  };
  const closeProject = () => {
    setSelectedProject(null);
    onDetailChange?.(false);
  };

  // Support both the older EXPLORE ALL WORK overlay and
  // the newer GSAP-controlled direct portfolio transition.
  const isVisible = Boolean(active);

  // Scroll inside the portfolio, not the page behind the overlay.
  // Explicit scrollTop assignment also works in nested mobile scroll containers.
  const goToSection = (event, sectionId) => {
    event?.preventDefault?.();
    if (selectedProject) {
      setSelectedProject(null);
      onDetailChange?.(false);
    }
    const container = scrollRef.current;
    const section = document.getElementById(sectionId);
    if (!container || !section) return;
    const header = container.parentElement?.querySelector('.hub-topbar');
    const headerHeight = (header?.getBoundingClientRect().height || 72) + 12;
    const top = Math.max(0,
      container.scrollTop +
      section.getBoundingClientRect().top -
      container.getBoundingClientRect().top - headerHeight
    );
    // Use direct scroll, rather than anchor navigation to the *underlying* page.
    // Browser smooth scrolling is applied by .hub-scroll in CSS.
    container.scrollTop = top;
  };

  const returnToProjects = () => {
    closeProject();
    requestAnimationFrame(() => goToSection(null, 'hub-projects'));
  };

  useEffect(() => {
    // Do not autofocus the close button: it can steal focus/scroll on mobile.
    const handleKeyDown = (event) => {
      if (isVisible && event.key === "Escape") {
        if (selectedProject) closeProject();
        else onClose?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, isVisible, selectedProject]);

  return (
    <div
      ref={hubRef}
      className="portfolio-hub"
      role="dialog"
      aria-modal={isVisible ? "true" : undefined}
      aria-hidden={!isVisible}
      aria-label="Dimpul Gulla complete portfolio"
      style={{ zIndex: 20, pointerEvents: active ? "auto" : "none", animation: "none" }}
    >
      <div className="hub-topbar">
        <button type="button" className="hub-logo" onClick={(event) => goToSection(event, "hub-intro")}>DG<span>.</span> <small>/ PORTFOLIO</small></button>
        <nav className="hub-nav" aria-label="Portfolio sections">
          <button type="button" onClick={(event) => goToSection(event, "hub-projects")}>Projects</button>
          <button type="button" onClick={(event) => goToSection(event, "hub-skills")}>Skills</button>
          <button type="button" onClick={(event) => goToSection(event, "hub-experience")}>Experience</button>
          <button type="button" onClick={(event) => goToSection(event, "hub-contact")}>Contact</button>
        </nav>
        <button ref={closeRef} type="button" className="hub-close" onClick={() => onClose?.()}>
          <span>BACK TO HOME</span> <b>×</b>
        </button>
      </div>

      <main className="hub-scroll" ref={scrollRef} style={selectedProject ? {overflowY: "hidden"} : undefined}>
        <section className="hub-intro hub-wrap" id="hub-intro">
          <div className="hub-intro-main">
            <div className="hub-eyebrow"><span className="hub-dot" /> SOFTWARE ENGINEERING · TECHNICAL QA · DATA ANALYTICS</div>
            <h1>BUILDING WITH<br /><em>PRECISION.</em></h1>
            <p>
              I'm Dimpul Gulla, an IT graduate working across software-oriented AI workflows,
              technical quality assurance, and data analysis. I combine programming knowledge,
              GitHub-based collaboration, structured testing, and evidence-driven audits to
              improve the reliability of AI systems and project deliverables.
            </p>
            <div className="hub-intro-links">
              <button type="button" className="hub-primary-link" onClick={(event) => goToSection(event, "hub-projects")}>EXPLORE PROJECTS <span>↗</span></button>
              <button type="button" className="hub-text-link" onClick={(event) => goToSection(event, "hub-skills")}>VIEW SKILLS ↓</button>
            </div>
          </div>
          {/* This is the SAME Three.js sculpture as on the homepage. */}
          <div className="hub-intro-art hub-shared-art" ref={artRef} aria-label="Reflective chrome sculpture with blue and green particles">
            <div className="hub-art-ambient" aria-hidden="true" />
            <div className="hub-art-sparks" aria-hidden="true">
              {ambientParticles.map(({id,style}) => <i key={id} style={style} />)}
            </div>
            <div className="hub-art-label">SAME SCULPTURE · CONTINUOUS MOTION</div>
          </div>
        </section>

        <section className="hub-section hub-wrap" id="hub-projects">
          <SectionHeading kicker="01 / SELECTED WORK" title="PROJECTS & EXPERIENCE">
            Personal builds and publicly approved project names from my professional work.
          </SectionHeading>

          <div className="hub-filters" role="group" aria-label="Filter projects">
            {[
              ["all", "All projects"],
              ["personal", "Personal builds"],
              ["professional", "Professional projects"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                className={filter === key ? "hub-filter active" : "hub-filter"}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {(filter === "all" || filter === "personal") && (
            <div className="hub-project-group">
              <div className="hub-group-label"><span>PERSONAL PROJECTS</span><span>02</span></div>
              <div className="hub-personal-grid">
                {personalProjects.map((project, index) => (
                  <article key={project.name} className="hub-personal-card">
                    <div className={`hub-project-illustration hub-art-${index + 1}`} aria-hidden="true">
                      <div className="hub-illustration-sphere" />
                    </div>
                    <div className="hub-personal-meta">{project.category} <span>0{index + 1}</span></div>
                    <h3>{project.name}</h3>
                    <p>{project.detail}</p>
                    <div className="hub-tags">
                      {project.chips.map((chip) => <span key={chip}>{chip}</span>)}
                    </div>
                    <button type="button" className="hub-project-open" onClick={() => openProject(project.name)}>
                      {project.name === "AI Voice Assistant" ? "VIEW PROJECT DEMO ↗" : "VIEW PROJECT DETAILS ↗"}
                    </button>
                  </article>
                ))}
              </div>
            </div>
          )}

          {(filter === "all" || filter === "professional") && (
            <div className="hub-project-group">
              <div className="hub-group-label"><span>PROFESSIONAL AI / QA PROJECTS</span><span>15</span></div>
              <p className="hub-project-note">
                Names of projects I have worked on. Specific client details, deliverables,
                and non-public evaluation information are intentionally not shown.
              </p>
              <div className="hub-professional-grid">
                {professionalProjects.map((name, index) => (
                  <article className="hub-professional-card" key={name}>
                    <button
                      type="button"
                      className="hub-professional-action"
                      onClick={() => openProject(name)}
                      aria-label={`View approved project overview for ${name}`}
                    >
                      <span className="hub-project-index">{String(index + 1).padStart(2, "0")}</span>
                      <strong className="hub-professional-name">{name}</strong>
                      <span className="hub-card-mark" aria-hidden="true">↗</span>
                    </button>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="hub-section hub-skills-section" id="hub-skills">
          <div className="hub-wrap">
            <SectionHeading kicker="02 / TOOLKIT" title="TECHNICAL SKILLS">
              The tools, technologies, and quality processes I work with.
            </SectionHeading>
            <div className="hub-skills-grid">
              {skillGroups.map((group) => (
                <article className="hub-skill-card" key={group.title}>
                  <div className="hub-skill-head"><span>{group.number}</span><span>↗</span></div>
                  <h3>{group.title}</h3>
                  <div className="hub-skill-tags">
                    {group.skills.map((skill) => <span key={skill}>{skill}</span>)}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="hub-section hub-wrap" id="hub-experience">
          <SectionHeading kicker="03 / PROFESSIONAL EXPERIENCE" title="ENGINEERING MEETS QUALITY.">
            Technical implementation support, AI evaluation, coding-focused QA, and data-driven reporting.
          </SectionHeading>
          <div className="hub-experience-grid">
            <article className="hub-experience-feature">
              <span className="hub-kicker">TECHNICAL QA / AI IMPLEMENTATION WORKFLOWS</span>
              <h3>Build.<br /><em>Validate.</em><br />Improve.</h3>
              <p>
                My current work combines software engineering practices with AI quality assurance:
                reviewing implementations, checking technical correctness, auditing model outputs,
                and documenting actionable issues. I work with coding and data tools while supporting
                structured GAB and related project workflows.
              </p>
            </article>
            <div className="hub-experience-rows">
              {[
                ["01", "GAB Technical Workflows & GitHub", "Supported GAB implementation and review workflows, using GitHub for code-oriented collaboration, change tracking, and technical checks."],
                ["02", "Programming & Scripting", "Working knowledge of Python, Java, SQL, and Shell for programming, data handling, technical investigation, and workflow support."],
                ["03", "Technical QA, Auditing & ANED", "Reviewed coding and generalist task packages, verified instruction adherence and technical accuracy, and documented actionable QA findings."],
                ["04", "AI Model Evaluation & RLHF", "Evaluated AI-generated outputs with structured criteria, evidence-based comparisons, error analysis, and quality reviews."],
                ["05", "Excel, Power BI & Reporting", "Used spreadsheet-based tracking and analysis in quality workflows; Microsoft Excel and Power BI are part of my data reporting toolkit."],
              ].map(([number, title, description]) => (
                <article className="hub-experience-row" key={number}>
                  <span>{number}</span>
                  <div><h4>{title}</h4><p>{description}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="hub-contact-section" id="hub-contact">
          <div className="hub-wrap hub-contact-content">
            <span className="hub-kicker">04 / LET'S CONNECT</span>
            <h2>HAVE A PROJECT<br />IN <em>MIND?</em></h2>
            <p>I'm open to software engineering, technical QA, AI evaluation, and data-focused opportunities.</p>
            <div className="hub-contact-links">
              <a href="mailto:dimpulgulla1@gmail.com">EMAIL ME ↗</a>
              <a href="https://github.com/dimpulgulla1" target="_blank" rel="noopener noreferrer">GITHUB ↗</a>
            </div>
            <div className="hub-bottomline"><span>© DIMPUL GULLA</span><span>BUILT WITH CURIOSITY</span></div>
          </div>
        </section>
      </main>
      {selectedProject && (
        <div className="hub-detail-screen" role="dialog" aria-modal="true" aria-label={`${selectedProject} project details`}>
          <header className="hub-detail-header">
            <span className="hub-logo">DG<span>.</span></span>
            <button className="hub-detail-back" type="button" onClick={returnToProjects}>← ALL PROJECTS</button>
          </header>
          {selectedProject === "AI Voice Assistant" ? (
            <div className="hub-voice-body">
              <div className="hub-voice-text">
                <span className="hub-kicker">PERSONAL PROJECT / 001</span>
                <h2>AI VOICE<br /><em>ASSISTANT.</em></h2>
                <p className="hub-voice-lead">Exploring more natural interaction through conversational AI and voice-based interfaces.</p>
                <div className="hub-voice-line" />
                <h3>PROJECT OVERVIEW</h3>
                <p>A personal project exploring voice interaction and conversational AI.</p>
                <h3>FOCUS</h3>
                <p>Voice interaction, AI integration, and software development.</p>
              </div>
              <div className="hub-voice-visual" aria-label="Animated AI voice assistant concept illustration">
                <div className="hub-voice-ring hub-voice-ring-a" />
                <div className="hub-voice-ring hub-voice-ring-b" />
                <div className="hub-voice-orb" />
                <div className="hub-voice-wave" aria-hidden="true">
                  {Array.from({length: 29}, (_, i) => <span key={i} style={{"--h": `${8 + Math.abs(Math.sin(i * .68)) * 35}px`, "--d": `${-i * .09}s`}} />)}
                </div>
                <span className="hub-voice-label">VOICE / AI · CONCEPT VISUALIZATION</span>
              </div>
            </div>
          ) : selectedProject === "Interactive 3D Portfolio" ? (
            <div className="hub-voice-body">
              <div className="hub-voice-text">
                <span className="hub-kicker">PERSONAL PROJECT / 002</span>
                <h2>INTERACTIVE<br /><em>3D PORTFOLIO.</em></h2>
                <p className="hub-voice-lead">A responsive personal portfolio built with React, Three.js, GSAP and Vite.</p>
                <p>It features a shared reflective chrome sculpture, particle transitions, and mobile-friendly project sections.</p>
                <a href="https://github.com/dimpulgulla1/dimpul-portfolio" target="_blank" rel="noopener noreferrer" className="hub-project-open hub-project-external">VIEW SOURCE ON GITHUB ↗</a>
              </div>
              <div className="hub-voice-visual hub-portfolio-visual" aria-hidden="true"><div className="hub-portfolio-symbol">DG<span>.</span></div></div>
            </div>
          ) : (
            <div className="hub-voice-body hub-confidential-body">
              <div className="hub-voice-text">
                <span className="hub-kicker">PROFESSIONAL PROJECT / APPROVED NAME</span>
                <h2>{selectedProject.toUpperCase()}<em>.</em></h2>
                <p className="hub-voice-lead">Professional AI and quality assurance project experience.</p>
                <div className="hub-voice-line" />
                <h3>PUBLIC PROJECT OVERVIEW</h3>
                <p>This name is approved for portfolio display. Specific client requirements, implementations, and non-public deliverables are not included here.</p>
              </div>
              <div className="hub-voice-visual hub-portfolio-visual" aria-hidden="true">
                <div className="hub-portfolio-symbol">DG<span>.</span></div>
              </div>
            </div>
          )}
          <footer className="hub-detail-footer"><span>PERSONAL PROJECTS</span><button type="button" onClick={returnToProjects}>← BACK TO PROJECTS</button></footer>
        </div>
      )}
    </div>
  );
}
