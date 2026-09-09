export default function WorkflowStepHeading({ label, title, text }: {
  label: string;
  title: string;
  text: string;
}) {
  return (
    <>
      <p className="t-eyebrow text-xtertiary">{label}</p>
      <h3 className="t-h2 text-xprimary max-w-[22ch]">{title}</h3>
      <p className="t-body1 text-xsecondary max-w-[46ch]">{text}</p>
    </>
  );
}
