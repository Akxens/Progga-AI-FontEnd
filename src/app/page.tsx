"use client";

import { ArrowRight, ArrowUp, ChevronRight, Languages, Menu, X, ArrowUpRight, BookOpen, Calculator, Camera, ChartNoAxesCombined, FlaskConical, ListChecks, MessageCircleQuestion, PlayCircle, Plus, ShieldCheck } from "lucide-react";
import { Inter } from "next/font/google";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Wings } from "@/components/landing/Wings";
import { Journey } from "@/components/landing/Journey";
import { PoweredBy } from "@/components/landing/PoweredBy";
import { ProblemFlow } from "@/components/landing/ProblemFlow";
import { FlyingTutor } from "@/components/landing/FlyingTutor";
import { PhotoPreview } from "@/components/chat/ComposerTools";
import { useT } from "@/i18n";
import { keepTutorPhoto } from "@/lib/tutorPhoto";
import styles from "./landing.module.css";

const inter = Inter({ subsets: ["latin"], variable: "--inter" });

export default function Landing() {
  return (
    <div className={`${inter.variable} ${styles.page}`}>
      <Nav />
      <main>
        <Hero />
        <PoweredBy />
        <Wings />
        <Journey />
        <HowItWorks />
        <Features />
        <Parents />
        <StudyStarters />
      </main>
      <Footer />
    </div>
  );
}

function Nav() {
  const { t } = useT();
  const menu = useRef<HTMLElement>(null);
  const links = [
    ["#wings", "landing.whatIsProgga"],
    ["#classes", "landing.classes"],
    ["#how", "landing.navHow"],
    ["#features", "landing.navFeatures"],
    ["#parents", "landing.navParents"],
  ] as const;
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link href="/" aria-label="Progga AI"><Logo size={32} /></Link>
        <nav className={styles.desktopNav}>
          {links.map(([href, label]) => <a key={href} href={href}>{t(label)}</a>)}
        </nav>
        <div className={styles.actions}>
          <LanguageSwitcher plain />
          <Link href="/login" className={styles.login}>{t("landing.login")}</Link>
          <Link href="/signup" className={styles.start}>{t("landing.start")} <ArrowUpRight size={17} /></Link>
          <button className={styles.menuButton} popoverTarget="main-menu" aria-label={t("landing.menu")}>
            <Menu size={22} />
          </button>
        </div>
        <nav id="main-menu" ref={menu} popover="auto" className={styles.mobileNav}
          aria-label={t("landing.menu")} onClick={() => menu.current?.hidePopover()}>
          <button aria-label={t("landing.closeMenu")}><X size={21} /></button>
          {links.map(([href, label]) => (
            <a key={href} href={href}>{t(label)}<ChevronRight size={17} /></a>
          ))}
          <Link href="/login">{t("landing.login")}<ArrowUpRight size={17} /></Link>
          <Link href="/signup">{t("landing.start")}<ArrowUpRight size={17} /></Link>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  const { t } = useT();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [question, setQuestion] = useState("");
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [tooBig, setTooBig] = useState(false);

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.url);
  }, [photo]);

  function ask(text: string) {
    const params = new URLSearchParams();
    if (text.trim()) params.set("q", text.trim());
    if (photo) params.set("photo", keepTutorPhoto(photo.file));
    router.push(params.size ? `/tutor?${params}` : "/tutor");
  }

  return (
    <section className={styles.hero}>
      <div className={styles.intro}>
        <a href="#classes" className={styles.badge}>
          <BookOpen size={17} />
          {t("landing.chip")} <span>•</span> {t("landing.classes")} <ChevronRight size={14} />
        </a>
        <h1>{t("landing.titleA")} <span>{t("landing.titleB")}</span></h1>
        <p>{t("landing.heroBody")}</p>
      </div>
      <div className={styles.composer}>
        <form onSubmit={e => { e.preventDefault(); ask(question); }}>
          {photo && <PhotoPreview src={photo.url} onRemove={() => setPhoto(null)} />}
          <textarea
            id="ask-progga"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                ask(question);
              }
            }}
            rows={2}
            maxLength={2000}
            placeholder={t("landing.askLabel") + "…"}
            aria-label={t("landing.askLabel")}
          />
          {tooBig && <p role="alert" className="text-sm text-red-700">{t("ask.tooBig")}</p>}
          <div className="flex items-center justify-between">
            <input
              ref={input} type="file" hidden accept="image/*"
              onChange={e => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                const large = file.size > 5 * 1024 * 1024;
                setTooBig(large);
                if (!large) setPhoto({ file, url: URL.createObjectURL(file) });
              }}
            />
            <button type="button" className={styles.attach} onClick={() => input.current?.click()}>
              <Camera size={18} /> {t("landing.photo")}
            </button>
            <button type="submit" className={styles.send}>
              {t("landing.askSend")} <ArrowUp size={18} strokeWidth={2.4} />
            </button>
          </div>
        </form>
        <div className={styles.examples}>
          <span>{t("landing.try")}</span>
          <button onClick={() => ask(t("landing.demoQ"))}><Calculator />{t("landing.demoQ")}</button>
          <button onClick={() => ask(t("landing.sky"))}><FlaskConical />{t("landing.sky")}</button>
        </div>
      </div>
      <FlyingTutor writing={!!question.trim() || !!photo} />
    </section>
  );
}

function HowItWorks() {
  return (
    <section id="how" className={styles.how}>
      <div className={styles.wrap}>
        <ProblemFlow />
      </div>
    </section>
  );
}

function Features() {
  const { t } = useT();
  const features = [
    [MessageCircleQuestion, "landing.f1t", "landing.f1d"],
    [Camera, "landing.f2t", "landing.f2d"],
    [PlayCircle, "landing.f3t", "landing.f3d"],
    [ListChecks, "landing.f4t", "landing.f4d"],
    [ChartNoAxesCombined, "landing.f7t", "landing.f7d"],
    [ShieldCheck, "landing.f8t", "landing.f8d"],
  ] as const;
  return (
    <section id="features" className={styles.features}>
      <div className={styles.wrap}>
        <div className={styles.sectionIntro}>
          <h2>{t("landing.featTitle")}</h2>
          <p>{t("landing.levelsBody")}</p>
        </div>
        <ul>
          {features.map(([Icon, title, text]) => (
            <li key={title}>
              <Icon aria-hidden size={23} strokeWidth={1.7} />
              <div>
                <h3>{t(title)}</h3>
                <p>{t(text)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Parents() {
  const { t } = useT();
  const topics = [
    ["landing.s5t", "landing.s5d"],
    ["landing.s2t", "landing.s2d"],
    ["landing.s3t", "landing.s3d"],
    ["landing.s4t", "landing.s4d"],
  ] as const;
  return (
    <section id="parents" className={styles.parents}>
      <div className={styles.wrap}>
        <div>
          <span className={styles.label}>{t("landing.parentsEyebrow")}</span>
          <h2>{t("landing.parentsTitle")}</h2>
          <p>{t("landing.parentsBody")}</p>
          <div className={styles.links}>
            <Link href="/signup?role=PARENT">{t("landing.parentsCta")}<ArrowUpRight size={16} /></Link>
            <Link href="/signup?role=TEACHER">{t("landing.parentsTeacher")}<ArrowUpRight size={16} /></Link>
          </div>
        </div>
        <div id="safety">
          <h3>{t("landing.safetyEyebrow")}</h3>
          {topics.map(([title, body]) => (
            <details key={title}>
              <summary>{t(title)}<Plus aria-hidden size={18} /></summary>
              <p>{t(body)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function StudyStarters() {
  const { t } = useT();
  const questions = [
    [Calculator, "landing.fractionsQuestion"],
    [FlaskConical, "landing.iceQuestion"],
    [Languages, "landing.englishQuestion"],
  ] as const;

  return (
    <section className={styles.starters}>
      <div className={styles.wrap}>
        <div>
          <h2>{t("landing.starterTitle")}</h2>
          <p>{t("landing.starterBody")}</p>
          <a href="#ask-progga">{t("landing.ownQuestion")} <ArrowUp size={16} /></a>
        </div>
        <ul>
          {questions.map(([Icon, key]) => (
            <li key={key}>
              <Link href={{ pathname: "/tutor", query: { q: t(key) } }}>
                <Icon size={19} aria-hidden />
                <span>{t(key)}</span>
                <ArrowRight size={17} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Footer() {
  const { t } = useT();
  return (
    <footer className={styles.footer}>
      <div className={styles.wrap}>
        <Link href="/" aria-label="Progga AI"><Logo size={29} /></Link>
        <span>© {new Date().getFullYear()} Progga AI</span>
        <nav>
          <a href="#how">{t("landing.navHow")}</a>
          <a href="#features">{t("landing.navFeatures")}</a>
          <a href="#safety">{t("landing.navSafety")}</a>
          <Link href="/login">{t("landing.login")}</Link>
          <Link href="/signup">{t("landing.start")}</Link>
        </nav>
      </div>
    </footer>
  );
}
