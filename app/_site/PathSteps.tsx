/** Steps along one line, like the hero's path. The step at `waitAt` is amber:
    that is where the process waits for a person. */
export default function PathSteps({
  steps,
  waitAt
}: {
  steps: readonly { label: string; detail: string; who: string }[];
  waitAt?: number;
}) {
  return (
    <ol className="mt-12 grid lg:auto-cols-fr lg:grid-flow-col">
      {steps.map((step, i) => (
        <li key={step.label} className="relative pb-8 pl-11 last:pb-0 lg:pb-0 lg:pl-0 lg:pr-6 lg:pt-12">
          {i < steps.length - 1 && (
            <span
              aria-hidden
              className="absolute left-[9px] top-3 h-full w-2 bg-primary lg:left-3 lg:top-[9px] lg:h-2 lg:w-full"
            />
          )}
          <span
            aria-hidden
            className={`absolute left-0 top-0.5 h-[26px] w-[26px] rounded-full lg:top-0 ${
              i === waitAt ? "bg-wait" : "bg-primary"
            }`}
          />
          <p className="text-[15px] text-quiet">{step.who}</p>
          <p className="font-head text-[21px] font-semibold leading-tight tracking-[-0.02em]">{step.label}</p>
          <p className="mt-1.5 text-[16px] leading-[1.45] text-quiet">{step.detail}</p>
        </li>
      ))}
    </ol>
  );
}
