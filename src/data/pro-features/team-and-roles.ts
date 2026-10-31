import type { ProFeatureContent } from "./types";

const teamAndRoles: ProFeatureContent = {
  slug: "team-and-roles",
  metaTitle: "Team members and roles for practices | xHeal",
  metaDescription:
    "Create a practice workspace, invite colleagues with the role they need, review pending invitations and access, and switch between practices in xHeal.",
  eyebrow: "Provider Workspace · Team & roles",
  heading: "Run your workspace as a team.",
  lead: "Create one workspace for your practice, invite colleagues with the role they need and keep the roster current. Each member works in the practice they were invited to, with their assigned access.",
  hero: {
    kind: "image",
    src: "/images/guides/provider/team.webp",
    width: 1340,
    height: 650,
    alt: "Team settings in Provider Workspace with a practice roster, an access column showing each member's role and an Invite member button.",
    caption: "The team roster, with roles in the access column. Fictional practice; demonstration data.",
  },
  highlights: [
    {
      icon: "rocket_launch",
      title: "One workspace for the practice.",
      body: "A practice owner creates the workspace and works through setup: practitioner profile, locations, services and team. Steps can be skipped and completed later.",
    },
    {
      icon: "groups",
      title: "Invite colleagues with a role.",
      body: "Invite a colleague by email, choose the role offered by the interface and review the access guidance alongside it.",
    },
    {
      icon: "shield",
      title: "Client sharing still applies.",
      body: "A role sets what a team member can do in the workspace. Access to a client's health information depends on what the client chooses to share.",
    },
  ],
  workflow: {
    heading: "From a new practice to a working team.",
    lead: "Owners and administrators with team access set up the practice and invite colleagues. Invited team members join through their invitation rather than creating a workspace of their own.",
    steps: [
      {
        title: "Create your practice.",
        body: "Register as a provider, create your practice and enter the business details requested. Check the practice name before continuing: it identifies the workspace your team will use. Then complete your practitioner profile and work through locations, services and team setup.",
      },
      {
        title: "Invite your team.",
        body: "Open your practice's team management view and review the existing roster first. Choose Invite member, enter the colleague's details and select their role. Pending invitations appear separately from colleagues who already have access, so you can follow up rather than invite the same person twice.",
      },
      {
        title: "Colleagues join with their invitation.",
        body: "An invited colleague opens the link, checks the practice name and signs in or registers with the intended account. They accept the invitation, complete their name and practitioner details, then open the workspace with their assigned access.",
      },
      {
        title: "Review access and settings.",
        body: "After a colleague accepts, check their profile, role and any service assignments. Each team member can adjust their own appearance and client-record layout in Settings, while some settings require administrative access.",
        media: {
          kind: "image",
          src: "/images/guides/provider/settings.webp",
          width: 1340,
          height: 530,
          alt: "General settings in Provider Workspace showing Light, Dark and System appearance options and a Classic or Health first client-record layout choice.",
          caption: "General settings: appearance and client-record layout. Fictional practice; demonstration data.",
        },
      },
    ],
  },
  details: {
    heading: "Good to know when working as a team.",
    items: [
      {
        title: "Navigation follows your role.",
        body: "The sections and editing controls a team member sees depend on their role. A missing administrative control does not mean the practice has no configuration.",
      },
      {
        title: "Working across practices.",
        body: "If you work in more than one practice, use the practice switcher, then check the workspace name before adding clients or changing settings.",
      },
      {
        title: "Created is not accepted.",
        body: "An invitation being created is different from being accepted. Use the pending invitation controls when a colleague cannot join, and check the destination email before replacing an invitation.",
      },
      {
        title: "Keep booking details current.",
        body: "Practitioner details and photos can appear in booking. Check them, and any service assignments, after a colleague joins.",
      },
      {
        title: "Layout is a personal preference.",
        body: "Classic and Health first change what the client overview leads with, not the underlying data. The choice is remembered in the browser where it was made.",
      },
    ],
  },
  boundaries: {
    heading: "What to keep in mind.",
    items: [
      "Practice membership does not override a client's sharing choices. Your team can access health information when the client has granted access through xHeal, and appointment details are handled separately from permission to view health records.",
      "Available roles, sections and editing controls can differ by role. Ask an owner or administrator to review access if a colleague needs additional responsibilities.",
      "Plan screens during setup are not evidence of a completed charge. Enterprise pricing is a custom per-seat price agreed with xHeal.",
      "Provider Workspace sits alongside your clinical record system, not in place of it.",
    ],
  },
  faqs: [
    {
      q: "What can my team see?",
      a: "Your team can access health information when the client has granted access through xHeal. Appointment details and permission to view health records are handled separately, and what each member can do in the workspace depends on their role.",
    },
    {
      q: "A colleague was invited but cannot join. What should we do?",
      a: "Check the pending invitation and the email it was sent to. An expired or unusable invitation needs a replacement from the practice. If your colleague signed in with another account, they should return to the invitation with the intended account rather than create a new workspace.",
    },
    {
      q: "Can I work in more than one practice?",
      a: "Yes. If you belong to more than one practice, use the practice switcher to move between them, and check the workspace name before adding clients or changing settings.",
    },
    {
      q: "How is the team priced?",
      a: "With Enterprise, your practice pays a custom per-seat price. We'll discuss your team and setup needs during the demo.",
    },
  ],
  related: ["online-booking", "appointments", "practice-analytics"],
};

export default teamAndRoles;
