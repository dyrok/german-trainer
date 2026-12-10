import React, { useEffect, useRef } from "react";
import { MentorAvatarFigure, getMentorPersona } from "./MentorAvatarFigure.jsx";
import { MentorComposer } from "./MentorComposer.jsx";
import { MentorSettings, MentorThread, mentorAccess } from "./MentorThread.jsx";

const dsaShortcuts = [
  { label: "My next step", prompt: "Analyze my progress and recommend the best next step right now." },
  { label: "Two Pointers lab", prompt: "Open the Two Pointers visual lab and give me a 1-sentence intuition." },
  { label: "C++ Sandbox", prompt: "Open the C++17 Sandbox with Binary Search Halving preset." },
  { label: "Hash Map clue", prompt: "Look up the Hash Map clue from the Pattern Compass and suggest a practice problem." },
  { label: "Practice Two Sum", prompt: "Open Code 100 problem Two Sum without spoiling the solution." },
  { label: "Arrays & Big-O quiz", prompt: "Create a gentle 5-question quiz on Arrays and Big-O complexity." },
];

const aiShortcuts = [
  { label: "Prompt Safety lab", prompt: "Open the AI Prompt Safety visual lab." },
  { label: "Explain prompt injection", prompt: "Explain what prompt injection is and how safety gates defend against it in plain English." },
  { label: "Safety Gates quiz", prompt: "Create a 5-question AI Tools quiz on safety gates and hallucinations." },
];

export const MentorStudio = React.memo(function MentorStudio({
  engine, subject, subjectLabel, actions, authUser, aiAccess, onOpenAuth, onOpenAdmin, renderMarkdown,
}) {
  const studio = useRef(null);
  const composer = useRef(null);
  const persona = getMentorPersona(engine.persona);
  const access = mentorAccess(engine, authUser, aiAccess);
  const suggestions = subject === "dsa" ? dsaShortcuts : subject === "ai" ? aiShortcuts : [
    { label: "My next step", prompt: `Check my ${subjectLabel} progress and recommend what to do next.` },
    { label: "Open course lab", prompt: `Open the interactive visual lab for ${subjectLabel}.` },
    { label: "Quiz me", prompt: `Create a friendly 5-question practice quiz for ${subjectLabel}.` },
  ];

  useEffect(() => {
    const visual = window.visualViewport;
    if (!visual) return;

    function fitComposer() {
      const frame = studio.current;
      const editing = composer.current?.contains(document.activeElement);
      const keyboard = editing && visual.height < window.innerHeight - 120;
      frame.style.setProperty("--mentor-studio-height", keyboard ? `${Math.floor(visual.height)}px` : "100dvh");
      frame.toggleAttribute("data-keyboard", keyboard);
      if (keyboard && composer.current.getBoundingClientRect().bottom > visual.offsetTop + visual.height) {
        composer.current.scrollIntoView({ block: "end" });
      }
    }

    visual.addEventListener("resize", fitComposer);
    visual.addEventListener("scroll", fitComposer);
    return () => {
      visual.removeEventListener("resize", fitComposer);
      visual.removeEventListener("scroll", fitComposer);
    };
  }, []);

  return (
    <section ref={studio} className="mentor-studio studio-card" data-testid="mentor-studio" data-mentor-surface aria-label="Mentor Studio chat">
      <header className="mentor-header">
        <div className="mentor-header-identity">
          <div aria-hidden="true"><MentorAvatarFigure character={engine.persona} mood={engine.mood} size={40} speaking={engine.speaking} /></div>
          <div className="min-w-0">
            <h2>{persona.name} <span>· {persona.role}</span></h2>
            <p className="mentor-header-status">{engine.statusLabel}</p>
          </div>
        </div>
        <MentorSettings engine={engine} access={access} />
      </header>
      <MentorThread
        key={engine.composerKey}
        engine={engine}
        mentorName={persona.name}
        access={access}
        actions={actions}
        renderMarkdown={renderMarkdown}
        suggestions={suggestions}
        subject={subject}
        onOpenAuth={onOpenAuth}
        onOpenAdmin={onOpenAdmin}
      />
      <div ref={composer} className="mentor-composer-slot"><MentorComposer key={engine.composerKey} engine={engine} disabled={access.disabled} subject={subject} /></div>
    </section>
  );
});
