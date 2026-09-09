import { isConnected, type ClinicSummary } from "@/lib/clinics";

export default function ClinicStatus({ clinic }: { clinic: ClinicSummary }) {
  const connected = isConnected(clinic);
  return <span className={`clinic-status ${connected ? "clinic-status--connected" : ""}`}>
    <span aria-hidden="true" />{connected ? "xHeal-connected" : "Not connected to xHeal"}
  </span>;
}
