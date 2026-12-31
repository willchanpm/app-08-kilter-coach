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
              <GradeRange
                low={GRADES.indexOf(minGrade)}
                high={GRADES.indexOf(maxGrade)}
                setLow={setMinGrade}
                setHigh={setMaxGrade}
              />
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

const lastGrade = GRADES.length - 1;
const position = (i: number) => (100 * i) / lastGrade + "%";

function GradeRange({
  low,
  high,
  setLow,
  setHigh,
}: {
  low: number;
  high: number;
  setLow: (value: Grade) => void;
  setHigh: (value: Grade) => void;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<"low" | "high" | null>(null);

  function drag(e: React.PointerEvent<HTMLDivElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const { left, width } = rail.current!.getBoundingClientRect();
    const index = Math.max(
      0,
      Math.min(lastGrade, Math.round(((e.clientX - left) / width) * lastGrade)),
    );
    // When handles meet, the first direction of travel chooses which one moves.
    let handle = active;
    if (!handle) {
      if (low === high && index === low) return;
      handle = index < (low + high) / 2 ? "low" : "high";
      setActive(handle);
      if (e.pointerType === "mouse")
        e.currentTarget
          .querySelector<HTMLInputElement>("input[name=" + handle + "]")
          ?.focus({ preventScroll: true });
    }
    if (handle === "low") setLow(GRADES[Math.min(index, high)]);
    else setHigh(GRADES[Math.max(index, low)]);
  }
  return (
    <fieldset>
      <legend className={styles.rangeLabel}>
        03　Grade range{" "}
        <b aria-hidden="true">
          {GRADES[low]} – {GRADES[high]}
        </b>
      </legend>
      <div
        className={styles.slider}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag(e);
        }}
        onPointerMove={drag}
        onLostPointerCapture={() => setActive(null)}
      >
        <div className={styles.rail} ref={rail}>
          <div
            className={styles.fill}
            style={{ left: position(low), right: position(lastGrade - high) }}
          />
          {GRADES.map((grade, i) => (
            <span
              key={grade}
              className={styles.tick}
              aria-hidden="true"
              style={{ left: position(i) }}
            >
              {i % 2 === 0 ? grade : ""}
            </span>
          ))}
          {[low, high].map((value, i) => (
            <div
              key={i}
              className={styles.thumb}
              data-dragging={active === (i ? "high" : "low") || undefined}
              style={{ left: position(value) }}
            >
              <input
                type="range"
                name={i ? "high" : "low"}
                min={i ? low : 0}
                max={i ? lastGrade : high}
                aria-label={i ? "Maximum grade" : "Minimum grade"}
                aria-valuetext={GRADES[value]}
                value={value}
                onChange={(e) =>
                  (i ? setHigh : setLow)(GRADES[e.currentTarget.valueAsNumber])
                }
              />
              <span />
            </div>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
