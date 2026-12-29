type Props = {
  active: number;
  total: number;
  // of the total
  totalClassName?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

// "01/04": only the number rolls to the next one, inside a parent that clips it.
// the numbers share one cell as wide as the widest of them, so nothing beside them moves when they change
const SlideCount = ({ active, total, totalClassName = "" }: Props) => (
  <>
    <span className="inline-grid justify-items-end">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          aria-hidden={i !== active}
          className={`[grid-area:1/1] transition-[translate] duration-800 ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none ${i === active ? "" : i < active ? "-translate-y-[250%]" : "translate-y-[250%]"}`}
        >
          {pad(i + 1)}
        </span>
      ))}
    </span>
    /<span className={totalClassName}>{pad(total)}</span>
  </>
);

export default SlideCount;
