import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="hire-barbers">
      <p>{"Your shop is busy, and you need another barber. But which part of the week needs help? A Saturday queue and a weekday opening are different problems. Before advertising, describe the actual work you need someone to handle."}</p>
      <h2>{"Schedule first, recruit second"}</h2>
      <p>{"Review the recent appointment patterns: which services fill quickly, which shifts are hardest to cover, and when the available chairs are not usable. O*NET's description of barber work includes client communication and maintaining tools and work areas. Your job post should explain how those responsibilities fit into your team's workflow."}</p>
      <h2>{"Write the listing for a specific person"}</h2>
      <p>{"State the city, shop type, service mix and expected days. If beard work is especially important, say so. If the shop takes walk-ins, explain how customers are distributed. Be clear about relevant credentials, supplies, appointment support and how the working arrangement will be explained. Avoid promises of a full client book or guaranteed income unless you can substantiate them."}</p>
      <h2>{"Interview against the role"}</h2>
      <p>{"Ask candidates to show examples they have permission to use and describe their own contribution. Ask everyone the same relevant questions about service experience, handling schedule changes and communication. Verify credentials through the appropriate authority, and evaluate the applicant against the actual responsibilities instead of unrelated personal characteristics."}</p>
      <h2>{"Prepare the chair before a new barber arrives"}</h2>
      <ul>
        <li>{"Identify the person who explains appointment and payment systems."}</li>
        <li>{"Explain the shop's process for walk-ins, breaks and closing."}</li>
        <li>{"Review equipment and supply availability."}</li>
        <li>{"Agree on a first-day schedule and introduction to the team."}</li>
        <li>{"Provide a contact for questions about the written arrangement."}</li>
      </ul>
      <p>{"A new hire should not have to discover basic expectations while customers wait. When your role is ready, "}<Link to="/post-job">{"post a job on EmviApp"}</Link>{". You can also read the "}<Link to="/blog/barber-jobs">{"barber job search guide"}</Link>{" to understand what strong candidates are likely to ask."}</p>
    </JournalArticle>
  );
}
