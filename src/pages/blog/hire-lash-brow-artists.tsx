import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="hire-lash-brow-artists">
      <p>{"A studio owner may think the solution to an overflowing calendar is to hire one more lash artist. First identify what is actually filling the day. If the new person is needed for a certain service, state that plainly. If the need is coverage during a specific shift, make the schedule equally clear."}</p>
      <h2>{"Distinguish the services"}</h2>
      <p>{"Write down the services your studio offers and the responsibilities the role will cover. The California licensing board's lash and brow bulletin is a useful reminder that different services may have different authorization requirements. Confirm the requirements that apply in your own jurisdiction, rather than accepting a short course certificate as automatic permission to perform every listed service."}</p>
      <h2>{"Build the vacancy around the schedule"}</h2>
      <p>{"Explain the appointment model, consultation time, booking support and expected days. If the professional is also expected to handle reception or customer follow-up, include those responsibilities. Specify the relevant credentials and what supplies or approved systems the studio provides."}</p>
      <h2>{"Review portfolios without overpromising"}</h2>
      <p>{"Ask candidates for examples they personally completed and have permission to display. Discuss how they explain expectations to clients and what they do when a requested service falls outside their expertise. Evaluate people consistently using the same role-related criteria. Avoid promises that a candidate will receive a guaranteed number of bookings."}</p>
      <h2>{"Create an onboarding checklist"}</h2>
      <ul>
        <li>{"Show the booking process and room assignment."}</li>
        <li>{"Identify the person responsible for product and procedural questions."}</li>
        <li>{"Review the studio's approved routines and customer privacy practices."}</li>
        <li>{"Clarify the schedule and written working arrangement."}</li>
        <li>{"Discuss how the professional should handle a timing or service mismatch."}</li>
      </ul>
      <p>{"An honest job post reduces misunderstandings before anyone walks through the door. "}<Link to="/post-job">{"Post your vacancy on EmviApp"}</Link>{", then use the "}<Link to="/blog/lash-artist-portfolio">{"lash artist portfolio checklist"}</Link>{" as a helpful interview preparation resource."}</p>
    </JournalArticle>
  );
}
