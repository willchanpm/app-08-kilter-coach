"use client";

import { useState, FormEvent, useRef } from "react";
import Board from "./Board";
import styles from "./session-planner.module.css";
import { Mood, Goal, Grade, SessionPlan } from "./types";
import { generateSessionPlan } from "./sessionPlans";

const GRADES: Grade[] = [
  "V0",
  "V1",
  "V2",
  "V3",
  "V4",
  "V5",
  "V6",
  "V7",
  "V8",
  "V9",
  "V10",
  "V11",
  "V12",
];

export default function Home() {
  const [mood, setMood] = useState<Mood>("Normal");
  const [goal, setGoal] = useState<Goal>("Fun");
  const [minGrade, setMinGrade] = useState<Grade>("V0");
  const [maxGrade, setMaxGrade] = useState<Grade>("V5");
  const [sessionPlan, setSessionPlan] = useState<SessionPlan | null>(null);

  const handleMinGradeChange = (grade: Grade) => {
    setMinGrade(grade);
    // Ensure max grade is not lower than min grade
    if (GRADES.indexOf(grade) > GRADES.indexOf(maxGrade)) {
      setMaxGrade(grade);
    }
  };

  const handleMaxGradeChange = (grade: Grade) => {
    setMaxGrade(grade);
    // Ensure min grade is not higher than max grade
    if (GRADES.indexOf(grade) < GRADES.indexOf(minGrade)) {
      setMinGrade(grade);
    }
  };

  const [done, setDone] = useState<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  function top() {
    heading.current?.focus();
    window.scrollTo(0, 0);
  }
  function generateSession(e: FormEvent) {
    e.preventDefault();
    setSessionPlan(generateSessionPlan(mood, goal, minGrade, maxGrade));
    setDone([]);
    top();
  }
  const goals: Goal[] = ["Power", "Technique", "Endurance", "Fun"];
  const moods: Mood[] = ["Fresh", "Normal", "Tired"];
  const count = mood === "Fresh" ? 4 : mood === "Tired" ? 2 : 3;
  const steps = sessionPlan
    ? [
        { name: "Warm-up", grade: "", text: sessionPlan.warmups.join(" · ") },
        ...sessionPlan.climbs.map((c) => ({
          name: c.name,
          grade: c.grade,
          text: c.description,
        })),
        { name: "Final drill", grade: "", text: sessionPlan.drill },
      ]
    : [];
  const current = steps.findIndex((_, i) => !done.includes(i));
  return (
    <main className={styles.shell}>
      <div className={styles.wall}>
        <Board focus={goals.indexOf(goal)} />
      </div>
      <div className={styles.wrap}>
        <header className={styles.brand}>
          <i aria-hidden="true" /> KilterCoach
        </header>
        <section className={styles.panel}>
          <h1 ref={heading} tabIndex={-1}>
            {sessionPlan ? "Your" : "Build your"} <em>session</em>
          </h1>
          {!sessionPlan ? (
            <form onSubmit={generateSession}>
              <fieldset>
                <legend>01　Energy</legend>
                <div className={styles.group}>
                  {moods.map((v, i) => (
                    <label key={v}>
                      <input
                        type="radio"
                        name="energy"
                        checked={mood === v}
                        onChange={() => setMood(v)}
                      />
                      <span>
                        <svg width="20" height="18" aria-hidden="true">
                          {[0, 1, 2].map((n) => (
                            <rect
                              key={n}
                              x={n * 6}
                              y={12 - n * 5}
                              width="4"
                              height={6 + n * 5}
                              fill="currentColor"
                              opacity={n < 3 - i ? 1 : 0.25}
                            />
                          ))}
                        </svg>
                        {v}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>02　Focus</legend>
                <div className={styles.group}>
                  {goals.map((v) => (
                    <label key={v}>
                      <input
                        type="radio"
                        name="goal"
                        checked={goal === v}
                        onChange={() => setGoal(v)}
                      />
                      <span>{v}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>03　Grade range</legend>
                <div className={styles.group}>
                  {[minGrade, maxGrade].map((value, i) => (
                    <GradePicker
                      key={i}
                      maximum={!!i}
                      value={value}
                      onPick={i ? handleMaxGradeChange : handleMinGradeChange}
                    />
                  ))}
                </div>
              </fieldset>
              <button className={styles.cta}>
                Generate session <span>↗</span>
              </button>
              <p className={styles.caption}>
                Warm-up　/　{count} problems　/　1 drill
              </p>
            </form>
          ) : (
            <>
              <div className={styles.settings}>
                {mood} · {goal} · {minGrade}–{maxGrade}
                <button
                  onClick={() => {
                    setSessionPlan(null);
                    top();
                  }}
                >
                  Edit setup
                </button>
              </div>
              <p className={styles.progress} role="status">
                {current === -1
                  ? "Session complete"
                  : done.length + " / " + steps.length + " complete"}
              </p>
              {steps.map((s, i) => (
                <button
                  type="button"
                  className={styles.step}
                  aria-current={current === i ? "step" : undefined}
                  aria-pressed={done.includes(i)}
                  key={i}
                  onClick={() =>
                    setDone((d) =>
                      d.includes(i) ? d.filter((x) => x !== i) : [...d, i],
                    )
                  }
                >
                  <b>
                    {done.includes(i) ? "✓" : String(i + 1).padStart(2, "0")}
                  </b>
                  <span>
                    <strong>{s.name}</strong>
                    {s.text}
                  </span>
                  <b>{s.grade}</b>
                </button>
              ))}
              <form onSubmit={generateSession}>
                <button className={styles.cta}>
                  Generate another <span>↻</span>
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function GradePicker({
  maximum,
  value,
  onPick,
}: {
  maximum: boolean;
  value: Grade;
  onPick: (grade: Grade) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const title = maximum ? "Maximum grade" : "Minimum grade";
  return (
    <>
      <button
        type="button"
        className={styles.grade}
        aria-haspopup="dialog"
        aria-label={title + " " + value}
        onClick={() => {
          const popup = ref.current!;
          popup.showModal();
          popup
            .querySelector<HTMLButtonElement>("[aria-pressed=true]")
            ?.focus();
        }}
      >
        {maximum ? "Max" : "Min"}
        <b>{value}</b>
        <svg width="16" height="10" aria-hidden="true">
          <path
            d="M2 2L8 8L14 2"
            stroke="currentColor"
            fill="none"
            strokeWidth="2"
          />
        </svg>
      </button>
      <dialog
        className={styles.picker}
        ref={ref}
        aria-label={title}
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
      >
        <section>
          <header>
            <h2>{title}</h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => ref.current?.close()}
            >
              ×
            </button>
          </header>
          <div>
            {GRADES.map((g) => (
              <button
                type="button"
                key={g}
                aria-pressed={g === value}
                onClick={() => {
                  onPick(g);
                  ref.current?.close();
                }}
              >
                {g}
              </button>
            ))}
          </div>
          <p>
            {maximum
              ? "Picking below the minimum lowers it too."
              : "Picking above the maximum raises it too."}
          </p>
        </section>
      </dialog>
    </>
  );
}
