import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="hire-estheticians">
      <p>{"A skincare studio may need another professional because appointment requests are growing, because an experienced team member is changing hours or because the business is expanding its permitted services. These are different reasons to hire and should lead to different job descriptions."}</p>
      <h2>{"Determine the need"}</h2>
      <p>{"Review the services the studio is actually equipped and authorized to offer, the hours with unfilled appointments and the skills already represented on your team. The Bureau of Labor Statistics identifies salons and spas as common skincare work settings. O*NET describes the occupation as involving client communication, service records and work area responsibilities. Translate those broad activities into your studio's specific responsibilities."}</p>
      <h2>{"Build a useful position description"}</h2>
      <p>{"State the role, location, expected schedule, permitted service mix and the credentials required under applicable rules. Include the onboarding contact, what supplies and systems are provided, and whether the professional will also coordinate bookings. Explain how applicants should send a portfolio or training history without requesting private client data."}</p>
      <h2>{"Evaluate relevant skills consistently"}</h2>
      <p>{"Ask a candidate what experience they have with the specific services the studio provides, how they handle an unclear appointment and how they document agreed work. Invite them to describe how they would escalate a matter beyond their training or permitted scope. Verify credentials through official channels and keep interview questions relevant to the position."}</p>
      <h2>{"Plan a first-week onboarding list"}</h2>
      <ul>
        <li>{"Introduce the professional to the booking and customer record systems."}</li>
        <li>{"Review studio-approved procedures and identify a supervisor or point of contact."}</li>
        <li>{"Clarify room preparation, supplies and appointment handoffs."}</li>
        <li>{"Establish time for questions and feedback."}</li>
        <li>{"Explain the written work arrangement and next review."}</li>
      </ul>
      <p>{"Do not promise client volume, earnings or medical outcomes. A credible job post respects candidates by providing details they can compare. "}<Link to="/post-job">{"Post the role on EmviApp"}</Link>{" when ready and share the "}<Link to="/blog/esthetician-jobs">{"esthetician job search checklist"}</Link>{" with candidates who want to prepare."}</p>
    </JournalArticle>
  );
}
