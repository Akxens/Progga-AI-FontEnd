import { useT } from "@/i18n";
import styles from "./Wings.module.css";

const wings = [
  { title: "landing.wingTutor", body: "landing.wingTutorBody", art: Tutor },
  { title: "landing.wingLearn", body: "landing.wingLearnBody", art: Learn },
  { title: "landing.wingCampus", body: "landing.wingCampusBody", art: Campus },
  { title: "landing.wingLabs", body: "landing.wingLabsBody", art: Labs },
] as const;

export function Wings() {
  const { t, n } = useT();
  return (
    <section id="wings" className={styles.wings} aria-labelledby="wings-heading">
      <div className={styles.inner}>
        <div className={styles.intro}>
          <div>
            <span>{t("landing.whatIsProgga")}</span>
            <h2 id="wings-heading">{t("landing.wingsTitle")}</h2>
          </div>
          <p>{t("landing.wingsIntro")}</p>
        </div>
        <ol className={styles.list}>
          {wings.map(({ title, body, art: Art }, index) => (
            <li key={title}>
              <div className={styles.figure} aria-hidden="true">
                <span>{n(`0${index + 1}`)}</span>
                <svg viewBox="0 0 128 88" fill="none" stroke="currentColor" strokeWidth="1.8"
                  strokeLinecap="round" strokeLinejoin="round">
                  <Art />
                </svg>
              </div>
              <div>
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Tutor() {
  return (
    <>
      <path fill="var(--wash)" d="M55 34h40q9 0 9 9v17q0 9-9 9h-2v10L79 69H55q-9 0-9-9V43q0-9 9-9Z" />
      <path fill="white" d="M33 14h40q10 0 10 10v20q0 10-10 10H49L34 66V54h-1q-10 0-10-10V24q0-10 10-10Z" />
      <path d="M36 27h32M36 35h22M36 43h15" />
      <path fill="currentColor" d="M96 8q1 10 10 11-9 1-10 10-1-9-10-10 9-1 10-11Z" />
      <path d="m70 60 4 4 12-13" strokeWidth="3" />
    </>
  );
}

function Learn() {
  return (
    <>
      <path fill="var(--wash)" d="M20 26q25-5 44 5 19-10 44-5v45q-25-5-44 5-19-10-44-5Z" />
      <path fill="white" d="M26 17q23-1 38 10 15-11 38-10v46q-23-1-38 9-15-10-38-9Z" />
      <path d="M64 27v45M35 30q11 0 20 5M35 39q11 0 20 5M35 48q8 0 13 3" />
      <path fill="currentColor" d="M74 22v19l6-5 6 5V18q-6 1-12 4Z" />
      <circle cx="97" cy="58" r="15" fill="white" />
      <path d="m90 58 5 5 9-10" strokeWidth="3" />
    </>
  );
}

function Campus() {
  return (
    <>
      <path fill="var(--wash)" d="M23 40h82v31H23Z" />
      <path fill="white" d="M43 36 64 21l21 15v35H43Z" />
      <path d="m37 39 27-20 27 20M64 19V6" />
      <path fill="currentColor" d="M64 6h17l-4 4 4 4H64Z" />
      <circle cx="64" cy="39" r="6" />
      <path d="M64 36v3l2 1M56 71V53h16v18M64 53v18M30 48v5m6-5v5m-6 6v5m6-5v5m56-16v5m6-5v5m-6 6v5m6-5v5M16 71h96M48 77h32" />
    </>
  );
}

function Labs() {
  return (
    <>
      <ellipse cx="64" cy="44" rx="45" ry="16" fill="var(--wash)" transform="rotate(-38 64 44)" />
      <ellipse cx="64" cy="44" rx="45" ry="16" transform="rotate(38 64 44)" />
      <ellipse cx="64" cy="44" rx="16" ry="38" />
      <circle cx="64" cy="44" r="7" fill="currentColor" />
      <circle cx="33" cy="20" r="4" fill="white" />
      <circle cx="98" cy="24" r="4" fill="currentColor" />
      <circle cx="70" cy="79" r="4" fill="white" />
    </>
  );
}
