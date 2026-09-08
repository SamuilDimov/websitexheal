import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/site";
import PageHeader from "@/components/ui/PageHeader";
import JsonLd from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/structured-data";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({ locale, path: "/how-we-handle-data", title: "How xHeal Data, Reports & Clinic Sharing Work", description: "Understand what you add to xHeal, how information is processed, how clinic sharing works, and the difference between live access and exported reports.", translated: true });
}

export default async function DataPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <>
    <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Data and sharing", path: "/how-we-handle-data" }])} />
    <PageHeader title="Your data, your care conversations." />
    <div className="x-container pb-24">
      <div className="max-w-[780px] rich-text">
        <p>xHeal brings together the information you choose to add: records, wearable trends and everyday notes. This page explains the difference between processing information in xHeal, granting a clinic access and sending a report.</p>
        <h2>What happens to the information I add?</h2>
        <p>Uploaded records, connected health data and conversation history are processed and stored to provide the app’s features. xHeal uses service providers, including cloud hosting and AI processing. The app is not an on-device-only record store.</p>
        <p>The <Link href="/privacy-policy">Privacy Policy</Link> describes the categories of information, purposes of processing, service providers, retention and rights. It also describes the use of anonymized and aggregated information for AI development. This summary does not replace that policy.</p>
        <h2>Does finding a clinic share my information?</h2>
        <p>No. Browsing the public map, viewing a profile or opening its website does not grant access to your xHeal health picture. Public listings contain provider information, not member records.</p>
        <h2>How does sharing with a connected clinic work?</h2>
        <ol><li>Choose a connected provider and open its profile in the xHeal web app.</li><li>Sign in if needed. If the app takes you to its home screen after sign-in, return to the clinic profile on this website and open it again. Choose the relevant service and review the appointment details.</li><li>Review the health-data sharing choice before confirming. The public map does not grant permission on your behalf.</li></ol>
        <p>Provider access is checked in xHeal against the client’s sharing choice. Appointment and relationship details are distinct from access to health records. A provider’s connection status describes its xHeal integration, not its clinical credentials.</p>
        <h2>What does withdrawing access change?</h2>
        <p>Changing consent affects access through xHeal. It cannot recall a PDF that has already been downloaded, a copy you sent, or information a recipient has retained in their own records. Ask the recipient directly about copies held outside xHeal.</p>
        <h2>Can I manage or delete my history?</h2>
        <p>Use the controls available in your app or contact <a href="mailto:support@xheal.ai">support@xheal.ai</a> for access or deletion requests. The Privacy Policy explains retention periods and exceptions, including legal requirements.</p>
        <h2>What can an xHeal report establish?</h2>
        <p>A report can help organize information and questions. An association between two trends does not prove that one caused the other. AI explanations can be incomplete or incorrect; check the source information and discuss care decisions with a professional.</p>
        <div className="flex flex-wrap gap-6 mt-8"><Link href="/specialist-ready-reports">Explore reports →</Link><Link href="/clinics">Find clinics →</Link><Link href="/privacy-policy">Read the Privacy Policy →</Link></div>
      </div>
    </div>
  </>;
}
