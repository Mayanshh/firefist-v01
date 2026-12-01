export default function AboutMarquee({ brands }: { brands: string[] }) {
  const row = [...brands, ...brands];
  return (
    <section aria-label="Clients" className="relative overflow-hidden py-[clamp(3rem,6vw,5rem)] [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <style>{`@keyframes ow-marquee{to{transform:translate3d(-50%,0,0)}}@media(prefers-reduced-motion:reduce){.ow-marquee{animation:none!important}}`}</style>
      <div className="ow-marquee flex w-max will-change-transform [animation:ow-marquee_45s_linear_infinite]">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center gap-[7vw] pr-[7vw] text-ink-muted" aria-hidden={k === 1}>
            {row.map((b, i) => <span key={i} className="whitespace-nowrap text-[1.05rem] font-semibold tracking-wide">{b}</span>)}
          </div>
        ))}
      </div>
    </section>
  );
}
