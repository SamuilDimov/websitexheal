export default function WorkflowStepHeading({ number, label, title, text }: {
  number: number;
  label: string;
  title: string;
  text: string;
}) {
  return (
    <>
      <p className="t-eyebrow text-xtertiary flex items-center gap-3">
        <span className="t-data text-xbrand">{String(number).padStart(2, "0")}</span>
        {label}
      </p>
      <h3 className="t-h2 text-xprimary max-w-[22ch]">{title}</h3>
      <p className="t-body1 text-xsecondary max-w-[46ch]">{text}</p>
    </>
  );
}
