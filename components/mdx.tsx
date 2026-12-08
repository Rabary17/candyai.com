import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { AffiliateLink } from "./AffiliateLink";
import { PriceCalculator } from "./PriceCalculator";
import { Todo, rich } from "./Rich";
import { TABLES } from "@/data/tables";
import { cellFr } from "@/data/tables-fr";
import { APPS } from "@/data/apps";
import { REVIEWS, THEMES, RV_LABELS, REVIEWS_CHECKED, REVIEWS_EXTRA, STAT_THEMES, RV_LABELS2, STRIP_ALT, RV_LABELS3 } from "@/data/reviews";
import prices from "@/data/prices.json";
import { byRoute, isUnpublishedRoute } from "@/lib/content";
import { T, type Lang } from "@/lib/site";
import { PROGRAMS, type ProgramId } from "@/lib/affiliates";


const TX: Record<"es" | "de" | "it", Record<string, string>> = {
  es: { " /mo": " /mes", "Best value": "Mejor precio", "Offers checked on ": "Ofertas revisadas el ", "Read the review": "Leer la opinión", "Try ": "Probar ", "Try it": "Probar", "Try": "Probar", "tokens/mo": "tokens/mes", "Name": "Nombre", "Subject": "Asunto", "Send": "Enviar", "Other": "Otro", "Partnership": "Colaboración", "Correction": "Corrección", "Tested by us": "Probado por nuestra redacción", "on": "el", "Our screenshots": "Nuestras capturas", "Verified facts, not marketing claims.": "Datos verificados, no promesas de marketing." },
  de: { " /mo": " /Monat", "Best value": "Bester Preis", "Offers checked on ": "Angebote geprüft am ", "Read the review": "Zum Testbericht", "Try ": "Teste ", "Try it": "Ausprobieren", "Try": "Testen", "tokens/mo": "Tokens/Monat", "Name": "Name", "Subject": "Betreff", "Send": "Senden", "Other": "Sonstiges", "Partnership": "Partnerschaft", "Correction": "Korrektur", "Tested by us": "Von uns getestet", "on": "am", "Our screenshots": "Unsere Screenshots", "Verified facts, not marketing claims.": "Geprüfte Fakten statt Marketingversprechen." },
  it: { " /mo": " /mese", "Best value": "Miglior prezzo", "Offers checked on ": "Offerte verificate il ", "Read the review": "Leggi la recensione", "Try ": "Prova ", "Try it": "Prova", "Try": "Prova", "tokens/mo": "token/mese", "Name": "Nome", "Subject": "Oggetto", "Send": "Invia", "Other": "Altro", "Partnership": "Collaborazione", "Correction": "Correzione", "Tested by us": "Testato dalla nostra redazione", "on": "il", "Our screenshots": "I nostri screenshot", "Verified facts, not marketing claims.": "Fatti verificati, non promesse di marketing." },
};

type Item = { q: string; a: string };

export function faqItemsFromBody(body: string): Item[] {
  // Extrait les Q/R de <Faq items={[...]} /> pour le JSON-LD (FAQ visible sur la page).
  const m = body.match(/<Faq items=\{(\[[\s\S]*?\])\}\s*\/>/);
  if (!m) return [];
  const out: Item[] = [];
  const re = /\{\s*q:\s*"((?:[^"\\]|\\.)*)",\s*a:\s*"((?:[^"\\]|\\.)*)"\s*\}/g;
  let x;
  while ((x = re.exec(m[1]))) {
    const clean = (s: string) => s.replace(/\\"/g, '"').replace(/<Todo>.*?<\/Todo>/g, "").trim();
    if (!/<Todo>/.test(x[1] + x[2])) out.push({ q: clean(x[1]), a: clean(x[2]) });
  }
  return out;
}

export function getMdxComponents(lang: Lang) {
  const t = T[lang];
  const fr = lang === "fr";
  const tx = (en: string, frs: string) => (fr ? frs : (TX[lang as "es" | "de" | "it"]?.[en] ?? en));
  const dec = lang !== "en";

  const scoreLabel = (n: number) => {
    const L: Record<string, [string, string, string, string]> = {
      fr: ["Excellent", "Très bon", "Bon", "Moyen"], en: ["Excellent", "Very good", "Good", "Fair"],
      es: ["Excelente", "Muy bueno", "Bueno", "Regular"], de: ["Hervorragend", "Sehr gut", "Gut", "Mittel"], it: ["Eccellente", "Molto buono", "Buono", "Discreto"],
    };
    const l = L[lang] ?? L.en;
    return n >= 8 ? l[0] : n >= 7 ? l[1] : n >= 6 ? l[2] : l[3];
  };
  const Stars = ({ n, small }: { n: number; small?: boolean }) => (
    <span className={`stars${small ? " stars--sm" : ""}`} role="img" aria-label={`${n}/10`}>
      ★★★★★<span style={{ width: `${Math.max(0, Math.min(10, n)) * 10}%` }}>★★★★★</span>
    </span>
  );

  const Section = ({ children, deep }: { children: ReactNode; deep?: boolean }) => (
    <div className={`block${deep ? " block--deep" : ""}`}>{children}</div>
  );

  return {
    Todo,
    a: ({ href = "", children }: { href?: string; children: ReactNode }) =>
      href.startsWith("/")
        ? (isUnpublishedRoute(href) ? <span>{children}</span> : <Link href={href}>{children}</Link>)
        : <a href={href} rel="nofollow noopener" target="_blank">{children}</a>,
    table: (p: { children: ReactNode }) => <div className="table-wrap"><table>{p.children}</table></div>,
    blockquote: (p: { children: ReactNode }) => <div className="callout callout--answer">{p.children}</div>,
    AffiliateLink,
    DisclosureStrip: () => null,

    TldrBox: ({ title, items }: { title: string; items: string[] }) => (
      <div className="tldr"><span className="eyebrow">{t.tldr}</span><p className="tldr__lead">{rich(title)}</p><ol>{items.map((i, k) => <li key={k}><span>{rich(i)}</span></li>)}</ol></div>
    ),

    VerdictBox: (p: {
      variant?: "duel"; score?: ReactNode; bestFor?: string; skipIf?: string; price?: string; pros?: string[]; cons?: string[]; program?: string; cta?: string;
      a?: { name: string; score?: string; price?: string; pros: string[]; cons: string[]; program?: string }; b?: { name: string; score?: string; price?: string; pros: string[]; cons: string[]; program?: string };
    }) => {
      if (p.variant === "duel" && p.a && p.b) {
        return (
          <div className="duel">
            {[p.a, p.b].map((s, i) => (
              <aside className="verdict" key={i}>
                <div className="verdict__top"><div style={{ font: "800 22px var(--f-display)" }}>{s.name}</div>{s.score && <div className="score" style={{ ["--s" as string]: Number(String(s.score).replace(",", ".")) || 0 }}><span>{rich(s.score)}<small>/10</small></span></div>}</div>
                {s.price && <div className="verdict__price">{rich(s.price)}</div>}
                <div className="proscons"><ul>{s.pros.map((x, k) => <li className="p" key={k}>{rich(x)}</li>)}</ul><ul>{s.cons.map((x, k) => <li className="c" key={k}>{rich(x)}</li>)}</ul></div>
                {(() => { const prog = s.program ?? (/candy/i.test(s.name) ? "candy-ai" : undefined); return prog && prog in PROGRAMS ? <AffiliateLink program={prog as ProgramId} placement={`duel-${i}`} className="btn btn--primary btn--block">{(tx("Try ", "Essayer ")) + PROGRAMS[prog as ProgramId].name} →</AffiliateLink> : null; })()}
              </aside>
            ))}
          </div>
        );
      }
      return (
        <aside className="verdict" aria-label="verdict">
          <div className="verdict__top">
            <div className="scorecard">
              <div className="score score--xl" style={{ ["--s" as string]: Number(p.score) || 0 }}><span>{dec ? String(p.score).replace(".", ",") : p.score}<small>/10</small></span></div>
              <div className="scorecard__meta">
                <div className="eyebrow">{t.score}</div>
                <Stars n={Number(p.score) || 0} />
                <div className="scorecard__label">{scoreLabel(Number(p.score) || 0)}</div>
              </div>
            </div>
          </div>
          <div className="verdict__who">
            {p.bestFor && <div><b className="good">{t.bestFor} : </b>{rich(p.bestFor)}</div>}
            {p.skipIf && <div><b className="bad">{t.skipIf} : </b>{rich(p.skipIf)}</div>}
          </div>
          <div className="proscons"><ul>{(p.pros ?? []).map((x, k) => <li className="p" key={k}>{rich(x)}</li>)}</ul><ul>{(p.cons ?? []).map((x, k) => <li className="c" key={k}>{rich(x)}</li>)}</ul></div>
          {p.price && <div className="verdict__price">{rich(p.price)}</div>}
          {(() => { const prog = (p.program ?? "candy-ai") as ProgramId; return prog in PROGRAMS ? <AffiliateLink program={prog} placement="verdict" className="btn btn--primary btn--lg btn--block">{p.cta ?? (tx("Try ", "Essayer ")) + PROGRAMS[prog].name} →</AffiliateLink> : null; })()}
        </aside>
      );
    },


    Strip: (p: { src: string; credit?: string; program?: string }) => {
      const alt = (STRIP_ALT[lang as "en"] ?? STRIP_ALT.en) + (p.credit ? ` (${p.credit})` : "");
      const img = <img src={p.src} alt={alt} loading="lazy" decoding="async" />;
      return (
        <figure className="strip">
          {p.program && p.program in PROGRAMS ? (
            <AffiliateLink program={p.program as ProgramId} placement="strip" className="strip__link">{img}</AffiliateLink>
          ) : img}
          <figcaption>{alt}</figcaption>
        </figure>
      );
    },

    UserRatings: (p: { apps: string[] }) => {
      const L3 = (k: string) => RV_LABELS3[k][lang as "en"] ?? RV_LABELS3[k].en;
      const rows = p.apps.filter((a) => REVIEWS[a]).flatMap((a) => REVIEWS[a].sources.filter((x) => x.status === "ok").map((x, i) => ({ a, x, i })));
      if (rows.length === 0) return null;
      const date = new Date(REVIEWS_CHECKED).toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
      return (
        <aside className="uratings" aria-label="user ratings">
          <div className="ureviews__head"><span className="ureviews__badge">&#9733; {RV_LABELS.badge[lang as "en"] ?? RV_LABELS.badge.en}</span><span className="ureviews__date">{RV_LABELS.checked[lang as "en"] ?? RV_LABELS.checked.en} {date}</span></div>
          <h3 className="ureviews__title">{L3("tableTitle")}</h3>
          <div className="table-wrap"><table>
            <thead><tr><th>{L3("app")}</th><th>{L3("source")}</th><th>{L3("score")}</th><th>{L3("count")}</th><th>{L3("complaint")}</th></tr></thead>
            <tbody>
              {rows.map(({ a, x, i }) => {
                const e = REVIEWS_EXTRA[a];
                const top = x.platform === "Trustpilot" && e && e.nNeg >= 10 && e.sNeg[0] ? `${STAT_THEMES[e.sNeg[0][0]][lang as "en"] ?? STAT_THEMES[e.sNeg[0][0]].en} (${e.sNeg[0][1]}%)` : "\u2014";
                const rev0 = APPS[a]?.review?.[lang] ?? APPS[a]?.review?.en;
                const rev = rev0 && !isUnpublishedRoute(rev0) ? rev0 : undefined;
                return (
                  <tr key={a + i}>
                    <td>{rev ? <Link href={rev}>{APPS[a]?.name ?? a}</Link> : (APPS[a]?.name ?? a)}</td>
                    <td><a href={x.url} target="_blank" rel="nofollow noopener noreferrer">{x.platform}</a></td>
                    <td><b className={`uratings__s uratings__s--${x.score! >= 4 ? "good" : x.score! >= 3 ? "mid" : "bad"}`}>{dec ? x.score!.toFixed(1).replace(".", ",") : x.score!.toFixed(1)}/5</b></td>
                    <td>{x.count}</td>
                    <td>{top}</td>
                  </tr>
                );
              })}
            </tbody>
          </table></div>
          <p className="ureviews__method">{RV_LABELS.method[lang as "en"] ?? RV_LABELS.method.en}</p>
        </aside>
      );
    },

    UserReviews: (p: { app: string }) => {
      const r = REVIEWS[p.app];
      if (!r) return null;
      const L = (k: string) => RV_LABELS[k][lang as "en"] ?? RV_LABELS[k].en;
      const name = APPS[p.app]?.name ?? (p.app in PROGRAMS ? PROGRAMS[p.app as ProgramId].name : p.app);
      const date = new Date(REVIEWS_CHECKED).toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
      const tone = (n: number) => (n >= 4 ? "good" : n >= 3 ? "mid" : "bad");
      const prog = APPS[p.app]?.program ?? p.app;
      const x = REVIEWS_EXTRA[p.app];
      const L2 = (k: string) => RV_LABELS2[k][lang as "en"] ?? RV_LABELS2[k].en;
      const ST = (k: string) => STAT_THEMES[k][lang as "en"] ?? STAT_THEMES[k].en;
      const mdate = (d: string) => new Date(d + "-01").toLocaleDateString(lang, { month: "long", year: "numeric", timeZone: "UTC" });
      return (
        <aside className="ureviews" aria-label="user reviews">
          <div className="ureviews__head">
            <span className="ureviews__badge">&#9733; {L("badge")}</span>
            <span className="ureviews__date">{L("checked")} {date}</span>
          </div>
          <h3 className="ureviews__title">{L("title")} {name}</h3>
          <div className="ureviews__sources">
            {r.sources.map((s, i) => {
              const tot = s.dist ? s.dist.reduce((a, b) => a + b, 0) : 0;
              return (
                <div key={i} className={`ureviews__src ureviews__src--${s.status === "removed" ? "off" : tone(s.score ?? 0)}`}>
                  <div className="ureviews__top">
                    <span className="ureviews__platform">{s.platform}</span>
                    {s.status === "ok" ? (
                      <span className="ureviews__score"><b>{s.score!.toFixed(1)}</b><i>/5</i><em>{s.count} {L("reviews")}</em></span>
                    ) : (
                      <span className="ureviews__off">{L("removedTag")}</span>
                    )}
                  </div>
                  {s.dist && (
                    <ul className="ureviews__bars">
                      {s.dist.map((n, j) => (
                        <li key={j}><span>{5 - j}&#9733;</span><div><b style={{ width: `${tot ? Math.round((n / tot) * 100) : 0}%` }} /></div><em>{tot ? Math.round((n / tot) * 100) : 0}%</em></li>
                      ))}
                    </ul>
                  )}
                  {s.status === "removed" && <p className="ureviews__note">{L("removed")}</p>}
                  {s.note && <p className="ureviews__note">{s.note[lang as "en"] ?? s.note.en}</p>}
                  {s.img && (
                    <figure className="ureviews__shot">
                      <img src={s.img} alt={`${L("shot")} ${name} - ${s.platform}`} loading="lazy" decoding="async" />
                      <figcaption>{L("shot")} &middot; {s.platform} &middot; <a href={s.url} target="_blank" rel="nofollow noopener noreferrer">{L("source")}</a></figcaption>
                    </figure>
                  )}
                </div>
              );
            })}
          </div>
          {(r.pos.length > 0 || r.neg.length > 0) && (
            <div className="ureviews__themes">
              {r.pos.length > 0 && (
                <div className="ureviews__col ureviews__col--pos"><h4>{L("like")}</h4><ul>{r.pos.map((k) => <li key={k}>{THEMES[k][lang as "en"] ?? THEMES[k].en}</li>)}</ul></div>
              )}
              {r.neg.length > 0 && (
                <div className="ureviews__col ureviews__col--neg"><h4>{L("dislike")}</h4><ul>{r.neg.map((k) => <li key={k}>{THEMES[k][lang as "en"] ?? THEMES[k].en}</li>)}</ul></div>
              )}
            </div>
          )}
          {x && (
            <div className="ureviews__deep">
              <p className="ureviews__read"><b>{x.read}</b> {L2("read")}</p>
              <div className="ureviews__stats">
                {x.nPos >= 10 && x.sPos.length > 0 && (
                  <div className="ureviews__stat ureviews__stat--pos"><h4>{L2("ofPos")}</h4><ul>{x.sPos.map(([k, v]) => <li key={k}><span>{ST(k)}</span><div><b style={{ width: `${Math.min(100, v * 2)}%` }} /></div><em>{v}%</em></li>)}</ul></div>
                )}
                {x.nNeg >= 10 && x.sNeg.length > 0 && (
                  <div className="ureviews__stat ureviews__stat--neg"><h4>{L2("ofNeg")}</h4><ul>{x.sNeg.map(([k, v]) => <li key={k}><span>{ST(k)}</span><div><b style={{ width: `${Math.min(100, v * 2)}%` }} /></div><em>{v}%</em></li>)}</ul></div>
                )}
              </div>
              <p className="ureviews__note">{L2("kw")}</p>
              {x.quotes && x.quotes.map((q, i) => (
                <blockquote key={i} className="ureviews__quote" lang="en">
                  <p>&ldquo;{q.q}&rdquo;</p>
                  <cite>{L2("quoted")}, {q.stars}&#9733;, {mdate(q.date)}{L2("original") ? ` (${L2("original")})` : ""}</cite>
                </blockquote>
              ))}
              {x.card && (
                <figure className="ureviews__shot ureviews__shot--card">
                  <img src={x.card} alt={`${L2("card")} - ${name}`} loading="lazy" decoding="async" />
                  <figcaption>{L2("card")}</figcaption>
                </figure>
              )}
            </div>
          )}
          <p className="ureviews__method">{L("method")}</p>
          {prog in PROGRAMS && (
            <AffiliateLink program={prog as ProgramId} placement="ureviews" className="btn btn--primary btn--lg btn--block">
              {L("cta")} {name} &rarr;
            </AffiliateLink>
          )}
        </aside>
      );
    },

    Tested: (p: {
      date: string;
      items: { k: string; v: string; s?: "good" | "warn" | "bad" }[];
      proof?: { src: string; alt: string; caption?: string }[];
      note?: string;
      program?: string;
      cta?: string;
    }) => (
      <aside className="tested" aria-label="hands-on test">
        <div className="tested__head">
          <span className="tested__badge">&#10003; {tx("Tested by us", "Test\u00e9 par la r\u00e9daction")}</span>
          <span className="tested__date">{tx("on", "le")} {p.date}</span>
        </div>
        <p className="tested__tag">{tx("Verified facts, not marketing claims.", "Des faits v\u00e9rifi\u00e9s, pas des promesses marketing.")}</p>
        <ul className="tested__grid">
          {p.items.map((it, i) => (
            <li key={i} className={`tested__item${it.s ? ` tested__item--${it.s}` : ""}`}>
              <span className="tested__k">{rich(it.k)}</span>
              <span className="tested__v">{rich(it.v)}</span>
            </li>
          ))}
        </ul>
        {p.proof && p.proof.length > 0 && (
          <div className="tested__proof">
            <span className="eyebrow">{tx("Our screenshots", "Nos captures d\u2019\u00e9cran")}</span>
            <div className="tested__shots">
              {p.proof.map((f, i) => (
                <figure key={i}><img src={f.src} alt={f.alt} loading="lazy" decoding="async" />{f.caption && <figcaption>{rich(f.caption)}</figcaption>}</figure>
              ))}
            </div>
          </div>
        )}
        {p.note && <p className="tested__note">{rich(p.note)}</p>}
        {p.program && p.program in PROGRAMS && (
          <AffiliateLink program={p.program as ProgramId} placement="tested" className="btn btn--primary btn--lg btn--block">
            {p.cta ?? (tx("Try ", "Essayer ")) + PROGRAMS[p.program as ProgramId].name} &rarr;
          </AffiliateLink>
        )}
      </aside>
    ),


    Shots: (p: { program?: string; items: { src: string; alt: string; caption?: string }[]; cta?: string }) => {
      const prog = p.program && p.program in PROGRAMS ? (p.program as ProgramId) : undefined;
      return (
        <div className="shots">
          <div className="shots__grid">
            {p.items.map((f, i) => {
              const fig = (
                <figure>
                  <img src={f.src} alt={f.alt} loading="lazy" decoding="async" />
                  <span className="shots__chip">{tx("See more", "Voir plus")} &rarr;</span>
                  {f.caption && <figcaption>{rich(f.caption)}</figcaption>}
                </figure>
              );
              return prog ? (
                <AffiliateLink key={i} program={prog} placement={`shots-${i}`} className="shots__link">{fig}</AffiliateLink>
              ) : (
                <div key={i} className="shots__link">{fig}</div>
              );
            })}
          </div>
          {prog && (
            <AffiliateLink program={prog} placement="shots-cta" className="btn btn--primary btn--lg btn--block">
              {p.cta ?? (tx("Try ", "Essayer ")) + PROGRAMS[prog].name} &rarr;
            </AffiliateLink>
          )}
        </div>
      );
    },

    PriceCards: () => (
      <div>
        <div className="plans">
          {prices.candyAi.plans.map((pl) => {
            const best = "best" in pl && pl.best;
            const price = "pricePerMonth" in pl ? `${pl.pricePerMonth}` : `${pl.pricePerMonthMin!.toFixed(2)}–${pl.pricePerMonthMax!.toFixed(2)}`;
            return (
              <div className={`plan${best ? " plan--best" : ""}`} key={pl.id}>
                {best && <span className="plan__badge">{tx("Best value", "Meilleur prix")}</span>}
                <span className="plan__name">{pl.label[lang === "fr" ? "fr" : "en"]}</span>
                <span className="plan__price">{fr ? `~${price.replace(/\./g, ",")} $` : `~$${price}`}<small style={{ font: "500 15px var(--f-body)", color: "var(--muted)" }}>{tx(" /mo", " /mois")}</small></span>
                <span className="plan__meta">{pl.tokens} {tx("tokens/mo", "jetons/mois")}</span>
                <AffiliateLink target="pricing" placement={`plan-${pl.id}`} className={`btn btn--block${best ? " btn--primary" : ""}`}>{t.cta}</AffiliateLink>
              </div>
            );
          })}
        </div>
        <p className="plans__note">{fr ? `Mêmes fonctions sur les trois formules. Prix relevés le ${prices.checked}, à revérifier.` : `Same features on all three. Prices checked on ${prices.checked}.`}</p>
      </div>
    ),

    PriceCalculator: () => <PriceCalculator lang={lang} />,

    ComparisonTable: ({ rows, columns }: { rows: string; columns?: string[]; extraColumn?: string }) => {
      const tb = TABLES[rows];
      if (!tb) return <Todo>table {rows}</Todo>;
      const head = columns ?? tb[lang === "fr" ? "fr" : "en"];
      return (
        <div className="table-wrap"><table>
          <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}<th /></tr></thead>
          <tbody>{tb.rows.map((r, i) => (
            <tr key={i}><td>{rich(fr ? cellFr(r.app) : r.app)}</td>{r.cells.map((c, k) => <td key={k}>{rich(fr ? cellFr(c) : c)}</td>)}
              <td>{r.program ? <AffiliateLink program={r.program as ProgramId} placement={`table-${rows}`} className="btn">{tx("Try", "Voir")}</AffiliateLink> : null}</td></tr>
          ))}</tbody>
        </table></div>
      );
    },

    QuickPicks: ({ items }: { items: { label: string; app: string; reason?: string }[] }) => (
      <div className="picks">{items.map((it, i) => {
        const prog = Object.keys(PROGRAMS).find((k) => PROGRAMS[k as ProgramId].name.toLowerCase() === it.app.replace(/\*/g, "").trim().toLowerCase()) as ProgramId | undefined;
        return (
          <div className="pick" key={i}>
            <span className="pick__label">{it.label}</span>
            <span className="pick__name">{rich(it.app)}</span>
            {it.reason && <span className="muted" style={{ fontSize: 14 }}>{rich(it.reason)}</span>}
            {prog && <AffiliateLink program={prog} placement={`pick-${i}`} className="btn btn--primary pick__cta">{tx("Try it", "Tester")} &rarr;</AffiliateLink>}
          </div>
        );
      })}</div>
    ),

    SafetyTiles: ({ items }: { items: { label: string; status: "good" | "warn" | "bad"; text: string }[] }) => (
      <div className="tiles">{items.map((it, i) => (
        <div className="tile" key={i}><span className={`tile__dot ${{ good: "g", warn: "o", bad: "r" }[it.status]}`} /><span className="tile__label">{it.label}</span><span className="tile__value">{rich(it.text)}</span></div>
      ))}</div>
    ),

    Steps: ({ items }: { items: string[] }) => <ol className="steps">{items.map((s, i) => <li key={i}>{rich(s)}</li>)}</ol>,

    Faq: ({ items }: { items: Item[] }) => (
      <section className="faq-block"><h2>{t.faq}</h2>
        <div className="faq">{items.map((it, i) => <details key={i} open={i === 0}><summary>{rich(it.q)}</summary><p>{rich(it.a)}</p></details>)}</div>
      </section>
    ),

    CtaBand: ({ title, text, program, label }: { title: string; text: string; program?: string; label?: string }) => (
      <div className="band"><div style={{ display: "flex", flexDirection: "column", gap: 14 }}><h2>{title}</h2><p>{text}</p></div>
        <div className="band__actions"><AffiliateLink program={(program ?? "candy-ai") as ProgramId} placement="band" className="btn btn--dark btn--lg">{label ?? t.cta} →</AffiliateLink></div></div>
    ),

    ReadNext: ({ items }: { items: string[]; variant?: string }) => <ReadNextGrid items={items} lang={lang} />,

    OffersBox: ({ checked, items }: { checked: string; items: { label: string; detail: string; status: string }[] }) => (
      <div className="callout"><span className="eyebrow">{tx("Offers checked on ", "Offres vérifiées le ")}{rich(checked)}</span>
        <ul>{items.map((o, i) => <li key={i}><b>{rich(o.label)}</b> — {rich(o.detail)} <span className="pill">{rich(o.status)}</span></li>)}</ul>
        <AffiliateLink target="pricing" placement="offers" className="btn btn--primary">{t.cta}</AffiliateLink></div>
    ),

    AppReview: ({ id }: { id: string }) => {
      const a = APPS[id];
      if (!a) return null;
      const rev0 = a.review?.[lang] ?? a.review?.en;
      const rev = rev0 && !isUnpublishedRoute(rev0) ? rev0 : undefined;
      return (
        <div className="callout" style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 200 }}><strong>{a.name}</strong>{a.score && <> <span className="appscore">{dec ? a.score.replace(".", ",") : a.score}<small>/10</small></span> <Stars n={Number(a.score)} small /></>}<br /><span style={{ color: "var(--muted)", fontSize: 14 }}>{((a.price as Record<string, string>)[lang] ?? a.price.en)}</span>{REVIEWS[id] && <><br /><span className="appusers">{RV_LABELS3.users[lang as "en"] ?? RV_LABELS3.users.en}{" : "}{REVIEWS[id].sources.filter((x) => x.status === "ok").map((x) => `${x.platform} ${dec ? x.score!.toFixed(1).replace(".", ",") : x.score!.toFixed(1)}/5 (${x.count})`).join(" \u00b7 ")}</span></>}</div>
          {rev && <Link href={rev} className="btn btn--ghost">{tx("Read the review", "Lire l’avis")}</Link>}
          {a.program && <AffiliateLink program={a.program as ProgramId} placement="appcard">{tx("Try it", "Essayer")} →</AffiliateLink>}
        </div>
      );
    },

    ContactForm: () => {
      const action = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT;
      if (!action) return <div className="brief">{tx("Form: set NEXT_PUBLIC_CONTACT_ENDPOINT (e.g. Formspree) in Vercel.", "Formulaire : définir NEXT_PUBLIC_CONTACT_ENDPOINT (ex. Formspree) dans Vercel.")}</div>;
      return (
        <form className="form" action={action} method="POST">
          <label>{tx("Name", "Nom")}<input name="name" required /></label>
          <label>Email<input name="email" type="email" required /></label>
          <label>{tx("Subject", "Objet")}<select name="subject"><option>{tx("Correction", "Correction")}</option><option>{tx("Partnership", "Partenariat")}</option><option>{tx("Other", "Autre")}</option></select></label>
          <label>Message<textarea name="message" rows={6} required /></label>
          <button className="btn btn--primary" type="submit">{tx("Send", "Envoyer")}</button>
        </form>
      );
    },
    Section,
  };
}

export function ReadNextGrid({ items, lang }: { items: string[]; lang: Lang }) {
  const t = T[lang];
  return (
    <div className="related">{items.map((r) => {
      const d = byRoute(r);
      if (!d) return null;
      return (
        <Link className="card" href={r} key={r}>
          {d.front.image ? <Image src={d.front.image} alt={d.front.imageAlt || d.front.h1} width={400} height={225} style={{ width: "100%", height: "auto", aspectRatio: "16/9", objectFit: "cover", borderRadius: 12 }} /> : <div className="ph" />}
          <span className="card__title">{d.front.h1}</span><span className="card__more">{t.read}</span>
        </Link>
      );
    })}</div>
  );
}
