import Reveal from "../Reveal";
import StartChallengeButton from "../StartChallengeButton";
import type { Dicionario } from "@/dicionarios/pt";
import CartaoDiagnostico from "./CartaoDiagnostico";

// Chamada para o diagnóstico, com as três etapas num cartão ao lado.
export default function Diagnostico({ t, whatsapp }: { t: Dicionario["diagnostico"]; whatsapp: string }) {
  return (
    <section className="relative w-full overflow-hidden bg-surface px-6 py-28 sm:px-10 md:py-36">
      <div aria-hidden className="pointer-events-none absolute left-0 top-1/2 h-[70%] w-[50%] -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(0,232,122,0.10),transparent)]" />

      <div className="relative mx-auto grid w-full max-w-[1200px] grid-cols-[minmax(0,1fr)] items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
        <Reveal targets="[data-r]" stagger={0.12} className="flex flex-col items-start gap-6">
          <h2 data-r className="max-w-[24ch] text-[34px] font-normal leading-[1.05] tracking-[-0.03em] text-ink sm:text-[44px]">
            {t.titulo}
          </h2>
          <p data-r className="max-w-[44ch] text-[17px] leading-relaxed text-white/78">
            {t.texto}
          </p>
          <div data-r className="flex flex-wrap gap-3">
            <StartChallengeButton href={whatsapp}>{t.cta}</StartChallengeButton>
          </div>
        </Reveal>

        <Reveal y={48} delay={0.15} className="w-full max-w-[540px] lg:justify-self-end">
          <CartaoDiagnostico t={t} />
        </Reveal>
      </div>
    </section>
  );
}
