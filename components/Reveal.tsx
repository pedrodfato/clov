"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { semIntro } from "./IntroReveal";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * A entrada do site inteiro: sobe um pouco, sai do desfoque e assenta com uma
 * desaceleração longa. Quem anima sem o <Reveal> (seções com pin, o menu)
 * espalha isto no gsap.from para todas as entradas terem o mesmo jeito.
 * O filtro é limpo no fim: deixado como blur(0px) ele apagaria o brilho de
 * quem já usa `filter` no CSS.
 */
export const ENTRADA = {
  opacity: 0,
  y: 32,
  filter: "blur(10px)",
  duration: 1,
  ease: "power3.out",
  clearProps: "filter",
} satisfies gsap.TweenVars;

/**
 * Roda `monta` quando `el` chega a meia tela de distância, ou num momento livre
 * depois da intro e da entrada do hero (~4s), para os saltos de âncora acharem
 * tudo pronto. Montar as entradas de fora da tela no carregamento (mesmo em
 * idle com prazo) caía bem no fim da intro e travava a entrada do hero no
 * celular. Devolve o cancelamento.
 */
export function quandoPerto(el: Element, monta: () => void) {
  let feito = false;
  let ocioso = 0;
  const io = new IntersectionObserver((e) => e[0].isIntersecting && uma(), { rootMargin: "50% 0px" });
  io.observe(el);
  const espera =
    "requestIdleCallback" in window
      ? window.setTimeout(() => (ocioso = requestIdleCallback(uma)), semIntro() ? 0 : 4000)
      : 0;
  const cancela = () => {
    feito = true;
    io.disconnect();
    clearTimeout(espera);
    if (ocioso) cancelIdleCallback(ocioso);
  };
  function uma() {
    if (feito) return;
    cancela();
    monta();
  }
  return cancela;
}

type Props = {
  children: React.ReactNode;
  className?: string;
  /** Divide os títulos/parágrafos em palavras e revela uma a uma. */
  split?: boolean;
  /** Seletor dentro do wrapper; sem ele, anima os filhos diretos. */
  targets?: string;
  stagger?: number;
  /** Segundos de espera depois que o gatilho dispara (a intro do site dura 3s). */
  delay?: number;
  y?: number;
  /** Gatilho do ScrollTrigger. O que fica no pé da página nunca sobe até 88%
   *  da tela e precisa de um mais baixo ("top bottom"). Sem clamp(): ele
   *  prende em 0 o gatilho do que já nasce à vista, e o hero não aparecia. */
  start?: string;
};

export default function Reveal({
  children,
  className,
  split,
  targets,
  stagger = 0.08,
  delay = 0,
  y = ENTRADA.y,
  start = "top 88%",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ctx: gsap.Context | undefined;
    let st: SplitText | undefined;
    let cancelled = false;

    // O StrictMode monta, desmonta e monta de novo em dev. Reverter dentro da
    // promise deixava o revert do 1º mount apagar o split do 2º, e a seção
    // ficava invisível. A flag descarta o efeito antigo antes dele criar nada.
    // As fontes mudam a quebra de linha: dividir antes delas carregarem
    // deixa as palavras nas posições erradas.
    // O que nasce fora da tela monta perto de aparecer (quandoPerto). O que
    // já está à vista (o hero) monta na hora, senão o delay da intro passaria
    // a contar do momento errado.
    let cancelaPerto = () => {};
    const monta = () => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        let items: Element[];
        if (split) {
          // aria "none": o padrão punha aria-label no elemento dividido, o que não
          // vale em <p>. As palavras continuam texto normal e são lidas em ordem.
          st = new SplitText(el.querySelectorAll("h1, h2, h3, p"), { type: "words", aria: "none" });
          items = st.words;
        } else {
          items = Array.from(targets ? el.querySelectorAll(targets) : el.children);
        }

        gsap.from(items, {
          ...ENTRADA,
          y,
          stagger,
          delay,
          scrollTrigger: { trigger: el, start },
        });
      }, el);
    };
    document.fonts.ready.then(() => {
      if (cancelled) return;
      if (el.getBoundingClientRect().top < window.innerHeight) monta();
      else cancelaPerto = quandoPerto(el, monta);
    });

    return () => {
      cancelled = true;
      cancelaPerto();
      ctx?.revert();
      st?.revert();
    };
  }, [split, targets, stagger, delay, y, start]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
