/** Bullet list of a treatment's instructions; renders nothing when there are none. */
export default function InstructionPoints({ points, title, className = "" }) {
  if (!points?.length) return null;
  return (
    <div className={className}>
      {title && <p className="mb-1 text-xs font-bold text-slate-500">{title}</p>}
      <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-700 marker:text-blue-500">
        {points.map((point, index) => <li key={index} className="break-words">{point}</li>)}
      </ul>
    </div>
  );
}
