"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Dicionario } from "@/dicionarios/pt";

const TEMPO = 4; // segundos em cada etapa

// As três etapas do diagnóstico, uma acesa por vez. Um traço verde enche sob a
// etapa acesa e, quando chega ao fim, passa a vez para a próxima; o realce de
// fundo desliza junto. Passar o mouse numa etapa acende ela e segura o ciclo. Fora da tela ou com movimento reduzido, nada anda.
export default function CartaoDiagnostico({ t }: { t: Dicionario["diagnostico"] }) {
  const [ativo, setAtivo] = useState(0);
  const [preso, setPreso] = useState(false);
  const [visivel, setVisivel] = useState(false);
  const [reduzido, setReduzido] = useState(false);
  const [realce, setRealce] = useState<{ y: number; h: number } | null>(null);
  const caixa = useRef<HTMLOListElement>(null);

  useEffect(() => {
    setReduzido(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver((e) => setVisivel(e[0].isIntersecting));
    io.observe(caixa.current!);
    return () => io.disconnect();
  }, []);

  // Mede a linha acesa para o realce deslizar até ela. As linhas mudam de
  // altura quando o texto quebra, então mede de novo a cada redimensionar.
  useLayoutEffect(() => {
    const mede = () => {
      const li = caixa.current?.querySelectorAll("li")[ativo];
      if (li) setRealce({ y: li.offsetTop, h: li.offsetHeight });
    };
    mede();
    window.addEventListener("resize", mede);
    return () => window.removeEventListener("resize", mede);
  }, [ativo]);

  const anda = !reduzido && visivel && !preso;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-6 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] sm:p-7">
      <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] pb-4 font-mono text-[12px] text-white/60">
        <span className="flex items-center gap-2.5">
          <span className="relative flex h-1.5 w-1.5">
            {!reduzido && <span className="absolute inset-0 animate-ping rounded-full bg-brand/70" />}
            <span className="relative h-1.5 w-1.5 rounded-full bg-brand" />
          </span>
          {t.rotulo}
        </span>
        <span>{t.meta}</span>
      </div>

      <ol ref={caixa} className="relative" onMouseLeave={() => setPreso(false)}>
        {realce && (
          <span
            aria-hidden
            className="absolute inset-x-[-12px] rounded-xl bg-brand/[0.045] transition-[transform,height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateY(${realce.y}px)`, height: realce.h, top: 0 }}
          />
        )}
        {t.etapas.map((e, i) => {
          const aceso = i === ativo || reduzido;
          return (
            <li
              key={e.titulo}
              onMouseEnter={() => (setAtivo(i), setPreso(true))}
              className="relative grid grid-cols-[28px_minmax(0,1fr)] border-t border-white/[0.07] py-5 first:border-t-0"
            >
              <span className={`pt-1.5 font-mono text-[12px] tabular-nums transition-colors duration-500 ${aceso ? "text-brand" : "text-white/45"}`}>
                {i + 1}
              </span>
              <div>
                <p className={`text-[22px] leading-tight tracking-[-0.02em] transition-colors duration-500 ${aceso ? "text-ink" : "text-white/55"}`}>
                  {e.titulo}
                </p>
                <p className={`mt-1 text-[15px] leading-snug transition-colors duration-500 ${aceso ? "text-white/72" : "text-white/50"}`}>
                  {e.texto}
                </p>
              </div>
              {/* O traço que marca o tempo da etapa. É o fim dele que avança o ciclo. */}
              {i === ativo && !reduzido && (
                <span
                  aria-hidden
                  onAnimationEnd={() => setAtivo((a) => (a + 1) % t.etapas.length)}
                  className="absolute bottom-[-1px] left-0 h-px w-full origin-left bg-brand shadow-[0_0_8px_rgba(0,232,122,0.6)]"
                  style={{ animation: `diag-encher ${TEMPO}s linear both`, animationPlayState: anda ? "running" : "paused" }}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
