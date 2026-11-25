export default function WorkflowStepHeading({ title, text }: {
  title: string;
  text: string;
}) {
  return (
    <>
      <h3 className="t-h2 text-xprimary max-w-[22ch]">{title}</h3>
      <p className="t-body1 text-xsecondary max-w-[46ch]">{text}</p>
    </>
  );
}
