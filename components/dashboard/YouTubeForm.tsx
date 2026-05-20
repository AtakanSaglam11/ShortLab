"use client";

import { useState, useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { GeneratedScript } from "@/lib/ai-generate";
import { trackEvent } from "@/lib/analytics";
import ScriptResults from "./ScriptResults";
import TrialResults from "./TrialResults";
import type { VideoAnalysis } from "./VideoAnalysisBlock";
import styles from "./GenerationCard.module.css";

type Phase = "idle" | "analyzing" | "analysis_ready" | "generating";

function isValidYouTubeUrl(url: string): boolean {
  return /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]{11}/.test(url);
}

function extractVideoId(url: string): string | null {
  const match = url.match(/(?:v=|youtu\.be\/)([^&?/]+)/);
  return match ? match[1] : null;
}

const SCRIPTS_BY_PLAN: Record<string, number> = {
  free: 1,
  starter: 5,
  pro: 10,
  pack: 5,
};

const HINT_KEY = "shorzy_hint_shown";

interface Props {
  credits: number;
  plan: string;
  showHint: boolean;
}

function ScoreCircle({ score, animate }: { score: number; animate: boolean }) {
  const r = 42;
  const cx = 52;
  const cy = 52;
  const circumference = 2 * Math.PI * r;
  const [displayScore, setDisplayScore] = useState(0);
  const [dashOffset, setDashOffset] = useState(circumference);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!animate) {
      setDisplayScore(0);
      setDashOffset(circumference);
      return;
    }
    const startTime = performance.now();
    const duration = 1500;
    function tick(now: number) {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const current = Math.round(score * eased);
      setDisplayScore(current);
      setDashOffset(circumference * (1 - current / 100));
      if (elapsed < 1) rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [animate, score, circumference]);

  const color = score >= 70 ? "#0053FF" : score >= 50 ? "#F59E0B" : "#EF4444";

  return (
    <svg width="88" height="88" viewBox="0 0 104 104" className={styles.scoreCircleSvg}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#EEF0F5" strokeWidth="8" />
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        transform={`rotate(-90 ${cx} ${cy})`}
      />
      <text x={cx} y={cy - 3} textAnchor="middle" dominantBaseline="middle" className={styles.scoreCircleValue} fill={color}>
        {displayScore}
      </text>
      <text x={cx} y={cy + 15} textAnchor="middle" className={styles.scoreCircleLabel} fill="#9CA3AF">
        /100
      </text>
    </svg>
  );
}

export default function YouTubeForm({ credits, plan, showHint }: Props) {
  const t = useTranslations("youtubeForm");
  const locale = useLocale();

  const STATUS_MESSAGES = [
    t("step0"),
    t("step1"),
    t("step2"),
    t("step4"),
    t("step5"),
    t("step6"),
    t("step7"),
    t("step3"),
  ];
  const LOOP_MSG_COUNT = 7;
  const READY_MSG_INDEX = 7;

  const SUGGESTIONS = [
    t("suggestion0"), t("suggestion1"), t("suggestion2"), t("suggestion3"),
    t("suggestion4"), t("suggestion5"), t("suggestion6"),
  ];

  // ── Form state
  const [url, setUrl] = useState("");
  const [instruction, setInstruction] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [hintVisible, setHintVisible] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [localCredits, setLocalCredits] = useState(credits);

  // ── Phase state
  const [phase, setPhase] = useState<Phase>("idle");

  // ── Analysis state
  const [analysis, setAnalysis] = useState<VideoAnalysis | null>(null);
  const [cardsRevealed, setCardsRevealed] = useState(false);
  const [scoreAnimated, setScoreAnimated] = useState(false);

  // ── Generation results
  const [scripts, setScripts] = useState<GeneratedScript[] | null>(null);
  const [isTrial, setIsTrial] = useState(false);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [generatedTitle, setGeneratedTitle] = useState<string | null>(null);
  const [trialResult, setTrialResult] = useState<{ videoId: string; videoTitle: string | null } | null>(null);

  // ── Results cascade
  const [resultsRevealed, setResultsRevealed] = useState(false);

  // ── Animation state
  const [videoIdForAnim, setVideoIdForAnim] = useState<string | null>(null);
  const [statusPhase, setStatusPhase] = useState(0);
  const [statusFading, setStatusFading] = useState(false);
  const [counter, setCounter] = useState(0);
  const [showSuccessMark, setShowSuccessMark] = useState(false);
  const [progressWidth, setProgressWidth] = useState(0);
  const [progressTransition, setProgressTransition] = useState("none");

  // ── Refs
  const inputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const fadeTimeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const statusIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const statusMsgIndexRef = useRef(0);
  const submittedUrlRef = useRef<string>("");
  const submittedInstructionRef = useRef<string>("");
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Derived
  const isAnimating = phase === "analyzing" || phase === "generating";
  const isValid = isValidYouTubeUrl(url);
  const language = locale === "fr" ? "Français" : "English";
  const hadValidUrlRef = useRef(false);

  // youtube_link_pasted: fires once when URL first becomes valid
  // Also preloads the thumbnail immediately so it's cached when the animation starts
  useEffect(() => {
    if (isValid && !hadValidUrlRef.current) {
      hadValidUrlRef.current = true;
      trackEvent("youtube_link_pasted");
      const id = extractVideoId(url);
      if (id) {
        const preload = new window.Image();
        preload.src = `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
      }
    } else if (!isValid) {
      hadValidUrlRef.current = false;
    }
  }, [isValid, url]);

  // analysis_displayed: fires when analysis cards fully appear
  useEffect(() => {
    if (cardsRevealed) {
      trackEvent("analysis_displayed");
    }
  }, [cardsRevealed]);

  // scripts_displayed: fires when results appear
  useEffect(() => {
    if (resultsRevealed) {
      trackEvent("scripts_displayed");
    }
  }, [resultsRevealed]);
  const isTrialUser = plan === "free" && localCredits > 0;
  const expectedScripts = SCRIPTS_BY_PLAN[plan] ?? 5;
  const totalScripts = isTrialUser ? 1 : expectedScripts;
  const counterStr = `${String(counter).padStart(2, "0")} / ${String(totalScripts).padStart(2, "0")}`;

  useEffect(() => {
    if (!showHint) return;
    try {
      if (!localStorage.getItem(HINT_KEY)) setHintVisible(true);
    } catch { /* noop */ }
  }, [showHint]);

  useEffect(() => {
    if (!popoverOpen) return;
    function handleClick(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [popoverOpen]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      if (statusIntervalRef.current) clearInterval(statusIntervalRef.current);
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
      fadeTimeoutsRef.current.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    if ((scripts || trialResult) && phase === "idle") {
      const tid = setTimeout(() => setResultsRevealed(true), 50);
      return () => clearTimeout(tid);
    } else {
      setResultsRevealed(false);
    }
  }, [scripts, trialResult, phase]);

  function dismissHint() {
    setHintVisible(false);
    try { localStorage.setItem(HINT_KEY, "1"); } catch { /* noop */ }
  }

  function showToast(msg: string) {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast(msg);
    toastTimeoutRef.current = setTimeout(() => setToast(null), 4000);
  }

  function cleanupAnimations() {
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    if (progressIntervalRef.current) { clearInterval(progressIntervalRef.current); progressIntervalRef.current = null; }
    if (statusIntervalRef.current) { clearInterval(statusIntervalRef.current); statusIntervalRef.current = null; }
    fadeTimeoutsRef.current.forEach(clearTimeout);
    fadeTimeoutsRef.current = [];
  }

  function startCounterAnim(maxVal: number, duration: number) {
    const startTime = performance.now();
    function tick(now: number) {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setCounter(Math.round(maxVal * eased));
      if (elapsed < 1) rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
  }

  function startProgressAnim(phaseDuration = 3000) {
    setProgressWidth(0);
    setProgressTransition("none");
    const t1 = setTimeout(() => {
      setProgressTransition(`width ${phaseDuration}ms cubic-bezier(0.25, 0.8, 0.35, 1)`);
      setProgressWidth(85);
      const t2 = setTimeout(() => {
        setProgressTransition("width 200ms linear");
        progressIntervalRef.current = setInterval(() => {
          setProgressWidth(prev => {
            if (prev >= 95) {
              if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
                progressIntervalRef.current = null;
              }
              return 95;
            }
            return Math.min(prev + 0.05, 95);
          });
        }, 100);
      }, phaseDuration + 100);
      fadeTimeoutsRef.current.push(t2);
    }, 20);
    fadeTimeoutsRef.current.push(t1);
  }

  function startStatusCycle() {
    statusMsgIndexRef.current = 0;
    setStatusPhase(0);
    setStatusFading(false);
    statusIntervalRef.current = setInterval(() => {
      setStatusFading(true);
      const tid = setTimeout(() => {
        statusMsgIndexRef.current = (statusMsgIndexRef.current + 1) % LOOP_MSG_COUNT;
        setStatusPhase(statusMsgIndexRef.current);
        setStatusFading(false);
      }, 300);
      fadeTimeoutsRef.current.push(tid);
    }, 3000);
  }

  function finishAnimations(finalCounter: number) {
    if (progressIntervalRef.current) { clearInterval(progressIntervalRef.current); progressIntervalRef.current = null; }
    if (statusIntervalRef.current) { clearInterval(statusIntervalRef.current); statusIntervalRef.current = null; }
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }

    setCounter(finalCounter);
    setShowSuccessMark(true);
    setProgressTransition("width 300ms ease");
    setProgressWidth(100);

    setStatusFading(true);
    const tid = setTimeout(() => {
      setStatusPhase(READY_MSG_INDEX);
      setStatusFading(false);
    }, 300);
    fadeTimeoutsRef.current.push(tid);
  }

  // ── Trial generate flow (called from handleSubmit fallback or handleGenerateClick) ──
  async function runTrialFlow(submittedUrl: string, vidId: string | null) {
    const sleep = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));

    cleanupAnimations();
    setPhase("generating");
    setShowSuccessMark(false);
    setProgressWidth(0);
    setProgressTransition("none");
    setStatusPhase(0);
    setStatusFading(false);
    setCounter(0);

    startCounterAnim(0, 3000);
    startStatusCycle();
    startProgressAnim(3000);

    try {
      const [data] = await Promise.all([
        fetch("/api/trial-generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ youtube_url: submittedUrl }),
        }).then(async (res) => {
          if (res.status === 402) return { error: "no_credits" as const };
          if (!res.ok) {
            const d = await res.json().catch(() => ({}));
            return { error: (d.error ?? t("genericError")) as string };
          }
          return res.json() as Promise<{ video_id: string; youtube_title: string | null }>;
        }),
        sleep(17000),
      ]);

      if ("error" in data) {
        cleanupAnimations();
        setPhase("idle");
        setProgressWidth(0);
        setError(data.error === "no_credits" ? t("trialEndedError") : data.error);
        return;
      }

      finishAnimations(1);
      setTimeout(() => {
        setPhase("idle");
        setLocalCredits(0);
        setTrialResult({
          videoId: vidId ?? data.video_id ?? "",
          videoTitle: data.youtube_title ?? null,
        });
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 300);
      }, 800);
    } catch {
      cleanupAnimations();
      setPhase("idle");
      setProgressWidth(0);
      setError(t("serverError"));
    }
  }

  // ── Paid generate flow ──
  async function runGenerateFlow(submittedUrl: string, submittedInstruction: string, vidId: string | null, analysisToSave?: VideoAnalysis | null) {
    const sleep = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));
    const MIN_DURATION = 4500;

    cleanupAnimations();
    setPhase("generating");
    setShowSuccessMark(false);
    setProgressWidth(0);
    setProgressTransition("none");
    setStatusPhase(0);
    setStatusFading(false);
    setCounter(0);

    startCounterAnim(expectedScripts - 1, 3000);
    startStatusCycle();
    startProgressAnim(3000);

    try {
      const [fetchResult] = await Promise.all([
        (async () => {
          const res = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              youtube_url: submittedUrl,
              user_instruction: submittedInstruction || undefined,
              language,
              analysis: analysisToSave ?? undefined,
            }),
          });
          if (res.status === 402) return { error402: true as const };
          if (!res.ok) {
            const d = await res.json().catch(() => ({}));
            return { apiError: (d.error ?? t("genericError")) as string };
          }
          return { data: await res.json() };
        })(),
        sleep(MIN_DURATION),
      ]);

      if ("error402" in fetchResult) {
        cleanupAnimations();
        setPhase("idle");
        setProgressWidth(0);
        setError(plan === "free" ? t("trialEndedError") : t("noCreditsError"));
        return;
      }
      if ("apiError" in fetchResult) {
        cleanupAnimations();
        setPhase("idle");
        setProgressWidth(0);
        setError(fetchResult.apiError ?? null);
        return;
      }

      const { data } = fetchResult;
      finishAnimations(expectedScripts);
      setTimeout(() => {
        setPhase("idle");
        setIsTrial(!!data.is_trial);
        setGeneratedUrl(submittedUrl);
        setGeneratedTitle(data.youtube_title ?? null);
        setScripts(data.scripts);
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 300);
      }, 800);
    } catch {
      cleanupAnimations();
      setPhase("idle");
      setProgressWidth(0);
      setError(t("serverError"));
    }
  }

  function handleGenerateClick() {
    trackEvent("scripts_generation_clicked");
    setCardsRevealed(false);
    setScoreAnimated(false);
    const vidId = extractVideoId(submittedUrlRef.current);
    if (isTrialUser) {
      runTrialFlow(submittedUrlRef.current, vidId);
    } else {
      runGenerateFlow(submittedUrlRef.current, submittedInstructionRef.current, vidId, analysis);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid) return;
    trackEvent("generation_started");
    dismissHint();

    const submittedUrl = url;
    const submittedInstruction = instruction.trim();
    submittedUrlRef.current = submittedUrl;
    submittedInstructionRef.current = submittedInstruction;
    const vidId = extractVideoId(submittedUrl);

    cleanupAnimations();
    setPhase("analyzing");
    setError(null);
    setToast(null);
    setScripts(null);
    setTrialResult(null);
    setAnalysis(null);
    setCardsRevealed(false);
    setScoreAnimated(false);
    setVideoIdForAnim(vidId);
    setStatusPhase(0);
    setStatusFading(false);
    setCounter(0);
    setShowSuccessMark(false);
    setProgressWidth(0);
    setProgressTransition("none");

    const sleep = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));

    // ══════════════════════════════════════════════
    // ANALYZE PHASE — real for both trial and paid users
    // (5s min, 10s max timeout for the API call)
    // ══════════════════════════════════════════════
    const counterMax = isTrialUser ? 0 : expectedScripts - 1;
    startCounterAnim(counterMax, 3000);
    startStatusCycle();
    startProgressAnim(5000);

    let analyzeResult: VideoAnalysis | null = null;
    try {
      const [result] = await Promise.all([
        Promise.race([
          fetch("/api/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ youtube_url: submittedUrl, locale }),
          }).then(async (res) => {
            if (!res.ok) return null;
            const d = await res.json().catch(() => null);
            return (d?.analysis as VideoAnalysis) ?? null;
          }),
          // Hard 10s timeout — treat as graceful fallback
          sleep(20000).then(() => null),
        ]),
        sleep(5000), // minimum animation duration
      ]);
      analyzeResult = result;
    } catch {
      // fall through to generate
    }

    cleanupAnimations();

    if (analyzeResult) {
      setAnalysis(analyzeResult);
      setPhase("analysis_ready");
      setTimeout(() => {
        setCardsRevealed(true);
        setScoreAnimated(true);
      }, 400);
    } else {
      // Graceful fallback: show toast and go directly to generate
      showToast(t("analyzeTimeoutToast"));
      if (isTrialUser) {
        await runTrialFlow(submittedUrl, vidId);
      } else {
        await runGenerateFlow(submittedUrl, submittedInstruction, vidId, analyzeResult);
      }
    }
  }

  return (
    <div className="w-full">
      {/* ══════════ BORDER WRAPPER + MORPH CARD ══════════ */}
      <div className={`${styles.cardBorderWrapper} ${isAnimating ? styles.cardBorderWrapperActive : ""}`}>
        <div className={`${styles.morphCard} ${isAnimating ? styles.morphCardGenerating : ""} ${phase === "analysis_ready" ? styles.morphCardAnalysisReady : ""}`}>

          {/* ── IDLE STATE: the form ── */}
          <div className={`${styles.stateIdle} ${phase !== "idle" ? styles.stateIdleHidden : ""}`}>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">

              {/* YouTube URL input */}
              <div className="relative">
                <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </div>
                <input
                  ref={inputRef}
                  type="url"
                  value={url}
                  onChange={(e) => { setUrl(e.target.value); setError(null); }}
                  onFocus={dismissHint}
                  placeholder={t("urlPlaceholder")}
                  className="w-full rounded-2xl border border-gray-200 bg-white py-4 pl-12 pr-4 text-base text-gray-900 placeholder-gray-400 outline-none shadow-sm transition-all focus:border-[#0053FF] focus:ring-2 focus:ring-blue-500/15"
                />
                {url && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    {isValid ? (
                      <svg className="h-5 w-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </div>
                )}
                {hintVisible && (
                  <div className="absolute left-0 top-[calc(100%+12px)] z-20 max-w-[calc(100%-2rem)]">
                    <div className="ml-8 h-0 w-0 border-b-[8px] border-b-[#0053FF] border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent" />
                    <div
                      className="flex items-center gap-2 rounded-2xl bg-[#0053FF] px-4 py-3 text-sm font-medium text-white shadow-lg shadow-blue-500/30"
                      style={{ animation: "hintPulse 2.5s ease-in-out infinite" }}
                    >
                      <span>{t("hintText")}</span>
                      <button
                        type="button"
                        onClick={dismissHint}
                        className="ml-1 flex-shrink-0 rounded-full p-0.5 opacity-70 hover:opacity-100"
                        aria-label={t("closeHint")}
                      >
                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Instruction field + suggestions */}
              <div className="flex items-start gap-2">
                <textarea
                  value={instruction}
                  onChange={(e) => setInstruction(e.target.value)}
                  placeholder={t("instructionPlaceholder")}
                  rows={1}
                  className="flex-1 resize-none overflow-hidden rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none shadow-sm transition-all focus:border-[#0053FF] focus:ring-2 focus:ring-blue-500/15"
                  style={{ minHeight: "2.5rem" }}
                  onInput={(e) => {
                    const el = e.currentTarget;
                    el.style.height = "auto";
                    el.style.height = `${el.scrollHeight}px`;
                  }}
                />
                <div className="relative flex-shrink-0" ref={popoverRef}>
                  <button
                    type="button"
                    onClick={() => setPopoverOpen((o) => !o)}
                    title={t("suggestionsTooltip")}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all ${
                      popoverOpen
                        ? "border-[#0053FF] bg-blue-50 text-[#0053FF]"
                        : "border-gray-200 bg-white text-gray-400 hover:border-blue-200 hover:text-[#0053FF]"
                    } shadow-sm`}
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                      />
                    </svg>
                  </button>
                  {popoverOpen && (
                    <div className="absolute right-0 top-[calc(100%+8px)] z-30 w-56 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-lg shadow-gray-200/80">
                      <p className="border-b border-gray-100 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-gray-400">
                        {t("suggestionsTitle")}
                      </p>
                      <ul className="py-1">
                        {SUGGESTIONS.map((s) => (
                          <li key={s}>
                            <button
                              type="button"
                              onClick={() => { setInstruction(s); setPopoverOpen(false); }}
                              className="w-full px-4 py-2.5 text-left text-sm text-gray-700 transition-colors hover:bg-blue-50 hover:text-[#0053FF]"
                            >
                              {s}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <svg className="mt-0.5 h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>
                    {error}
                    {plan === "free" && localCredits === 0 && (
                      <>{" "}<a href="/dashboard/billing" className="font-semibold underline underline-offset-2 hover:text-red-900">{t("seePlans")}</a></>
                    )}
                  </span>
                </div>
              )}

              {/* Generate button */}
              <button
                type="submit"
                disabled={!isValid || isAnimating || localCredits === 0}
                aria-disabled={!isValid || isAnimating || localCredits === 0}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0053FF] py-4 text-base font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700 hover:shadow-blue-500/30 hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
              >
                {t("generateBtn")}
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </button>
            </form>
          </div>

          {/* ── GENERATING / ANALYZING STATE: scan animation ── */}
          <div
            className={`${styles.stateGenerating} ${isAnimating ? styles.stateGeneratingVisible : ""}`}
            aria-live="polite"
            aria-label={phase === "generating" ? t("generating") : t("analyzing")}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div
                  className="h-1.5 w-1.5 rounded-full bg-[#0053FF]"
                  style={{ boxShadow: "0 0 8px #0053FF" }}
                />
                <span className="text-[11px] uppercase tracking-wider text-gray-500">
                  {phase === "generating" ? t("generating") : t("analyzing")}
                </span>
              </div>
              <span className={`${styles.successMark} ${showSuccessMark ? styles.successMarkVisible : ""}`}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
            </div>

            {/* Thumbnail with scan */}
            <div className={styles.thumbWrap}>
              {videoIdForAnim ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`https://img.youtube.com/vi/${videoIdForAnim}/hqdefault.jpg`}
                  alt="YouTube thumbnail"
                  className={styles.thumbImg}
                />
              ) : (
                <div className={styles.thumbFallback}>
                  <svg className="relative h-10 w-10 text-white/40" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z" />
                  </svg>
                </div>
              )}
              <div className={`${styles.scanLine} ${isAnimating ? styles.scanLineLoop : ""}`} />
              <div className={`${styles.scanTrace} ${isAnimating ? styles.scanTraceLoop : ""}`} />
            </div>

            {/* Progress bar */}
            <div className={styles.progressWrap}>
              <div
                className={`${styles.progressFill} ${isAnimating ? styles.progressShimmer : ""}`}
                style={{ width: `${progressWidth}%`, transition: progressTransition }}
              />
            </div>

            {/* Status + counter */}
            <div className={styles.statusRow}>
              <span
                className={`${styles.statusText} ${statusFading ? styles.statusFading : ""}`}
                aria-live="polite"
              >
                {STATUS_MESSAGES[statusPhase]}
              </span>
              <span className={styles.statusCounter}>{counterStr}</span>
            </div>
          </div>

          {/* ── ANALYSIS READY STATE ── */}
          <div
            className={`${styles.stateAnalysisReady} ${phase === "analysis_ready" ? styles.stateAnalysisReadyVisible : ""}`}
            aria-live="polite"
          >
            {analysis && (
              <div className="flex flex-col gap-3">
                {/* Score circle + niche */}
                <div
                  className={`${styles.analysisCard} ${cardsRevealed ? styles.analysisCardRevealed : ""} flex items-start gap-4`}
                  style={{ "--delay": "0ms" } as React.CSSProperties}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">
                      {t("nicheDetected")}
                    </p>
                    <p className="text-sm font-bold text-gray-900 leading-snug">{analysis.niche}</p>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{analysis.niche_description}</p>
                  </div>
                  <div className="flex-shrink-0 flex flex-col items-center gap-0.5">
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-400">
                      {t("potential")}
                    </p>
                    <ScoreCircle score={analysis.shorts_potential_score} animate={scoreAnimated} />
                  </div>
                </div>

                {/* Strengths */}
                <div
                  className={`${styles.analysisCard} ${cardsRevealed ? styles.analysisCardRevealed : ""} rounded-xl border border-green-100 bg-green-50 px-4 py-3`}
                  style={{ "--delay": "100ms" } as React.CSSProperties}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-green-600 mb-2">
                    {t("strengths")}
                  </p>
                  <ul className="flex flex-col gap-1.5">
                    {analysis.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                        <svg className="mt-0.5 h-3 w-3 flex-shrink-0 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses */}
                <div
                  className={`${styles.analysisCard} ${cardsRevealed ? styles.analysisCardRevealed : ""} rounded-xl border border-orange-100 bg-orange-50 px-4 py-3`}
                  style={{ "--delay": "200ms" } as React.CSSProperties}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-orange-600 mb-2">
                    {t("weaknesses")}
                  </p>
                  <ul className="flex flex-col gap-1.5">
                    {analysis.weaknesses.map((w, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                        <svg className="mt-0.5 h-3 w-3 flex-shrink-0 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {w}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA */}
                <div
                  className={`${styles.analysisCard} ${cardsRevealed ? styles.analysisCardRevealed : ""}`}
                  style={{ "--delay": "320ms" } as React.CSSProperties}
                >
                  <button
                    type="button"
                    onClick={handleGenerateClick}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0053FF] py-4 text-base font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700 hover:shadow-blue-500/30 hover:scale-[1.01] active:scale-[0.98]"
                  >
                    {t("generateNow")}
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* ── Toast notification (analysis timeout fallback) ── */}
      {toast && (
        <div className="mt-2 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-700">
          <svg className="h-3.5 w-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {toast}
        </div>
      )}

      {/* ══════════ RESULTS (below the card) ══════════ */}
      {(scripts || trialResult) && phase === "idle" && (
        <div
          ref={resultsRef}
          className={`mt-8 ${styles.cascadeSection} ${resultsRevealed ? styles.cascadeSectionRevealed : ""}`}
        >
          {scripts && (
            <ScriptResults
              scripts={scripts}
              videoUrl={generatedUrl ?? undefined}
              videoTitle={generatedTitle ?? undefined}
              isTrial={isTrial}
              onReset={() => {
                setScripts(null);
                setGeneratedUrl(null);
                setGeneratedTitle(null);
                setIsTrial(false);
                setError(null);
              }}
            />
          )}
          {trialResult && (
            <TrialResults
              videoId={trialResult.videoId}
              videoTitle={trialResult.videoTitle}
              onReset={() => {
                setTrialResult(null);
                setUrl("");
                setInstruction("");
                setError(null);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
