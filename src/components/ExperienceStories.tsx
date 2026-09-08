import { Link } from "@/i18n/navigation";

// Published first-person accounts, with the authors' relationship made explicit.
const stories = [
  { title: "A lab result worth following up", author: "Trifon Getsov · xHeal co-founder", slug: "case-study-how-xheal-helped-me-reduce-early-insulin-resistance", text: "Trifon describes his own health journey, the information he reviewed and the questions it raised.", action: "Read Trifon's account" },
  { title: "From recurring headaches to an eye appointment", author: "Kalin Stoev · xHeal Head of Engineering", slug: "how-xheal-connected-my-headaches-to-my-eyes", text: "Kalin shares how he organized his headache history and followed up with a professional.", action: "Read Kalin's account" },
  { title: "From your first source to your next appointment", author: "xHeal team · Product walkthrough", slug: "four-everyday-journeys-xheal-v2", text: "Explore the steps for adding information, reviewing it and preparing for your next appointment.", action: "See the product walkthrough" },
];

export default function ExperienceStories() {
  return <div>
    <div className="grid gap-5 md:grid-cols-3">{stories.map((story) => <article key={story.slug} className="x-card p-7 flex flex-col gap-4">
      <p className="t-data text-xsecondary">{story.author}</p>
      <h3 className="t-h4">{story.title}</h3>
      <p className="t-body2 text-xsecondary">{story.text}</p>
      <Link href={`/blog/${story.slug}`} className="x-link mt-auto">{story.action} →</Link>
    </article>)}</div>
    <p className="t-caption text-xsecondary mt-5">First-person accounts and product examples. Individual experiences do not establish clinical effectiveness or predict another person’s results.</p>
  </div>;
}
