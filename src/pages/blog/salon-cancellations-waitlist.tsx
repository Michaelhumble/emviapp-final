import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="salon-cancellations-waitlist">
      <p>{"Someone cancels a haircut for the afternoon while another client is asking for an earlier appointment next week. Both messages arrive when the front desk is already busy. Without a system, the opening may go unused and the client who wanted it may never hear about it."}</p>
      <p>{"Zenoti's 2026 beauty and wellness benchmark includes appointment changes and no-shows among the issues it studies. That is a good prompt to inspect your own workflow. You do not need to assume that every cancellation is bad or that customers owe you an explanation."}</p>
      <h2>{"Know which hours are genuinely available"}</h2>
      <p>{"Create a single source of truth for today's schedule. A slot is available only when a suitable professional, room and equipment can actually serve that client. Check that the service duration and transition time fit. Do not show the same time to several people as if each had a guaranteed reservation."}</p>
      <p>{"An opening created by a cancellation may not fit every service. A quick consultation and a more involved beauty service are different. Confirm the service with the team before offering the time."}</p>
      <h2>{"Invite, do not pressure"}</h2>
      <p>{"When a client asks about an earlier visit, offer the option of joining a short waitlist. Explain what kind of contact they can expect and let them decline. Store their information in the business's authorized system, with appropriate access controls. Avoid collecting unnecessary data or making public lists of clients."}</p>
      <p>{"Sample message to a client who has agreed to receive an update: \"An earlier appointment has become available. If you'd like to check whether it fits your schedule, let us know.\" Do not add false urgency or pressure. If someone says no or requests no more messages, respect that."}</p>
      <h2>{"Give every opening an owner"}</h2>
      <p>{"Choose who checks the calendar, who contacts consenting clients and who confirms the booking. When a client accepts, update the actual schedule promptly so a colleague does not send the same offer to someone else. If no one accepts, let the time remain available rather than inventing a reservation."}</p>
      <p>{"For a small salon, one staff member may handle all three tasks. In a larger studio, a shared booking system can help coordinate the handoff. Keep the process simple enough to follow during a busy day."}</p>
      <h2>{"Review what the waitlist tells you"}</h2>
      <p>{"At the end of the week, record anonymous totals: genuine cancellations, available times, waitlist offers accepted and visits actually completed. If the waitlist regularly fills a particular shift but the shop is otherwise full, evaluate whether there's a real service-capacity gap. If openings are seldom filled, try improving service descriptions and booking information rather than rushing to expand staff."}</p>
      <p>{"Use our "}<Link to="/blog/my-salon-is-slow">{"seven-day salon recovery plan"}</Link>{" to diagnose slow appointments. When the data shows a specific recurring staffing gap, "}<Link to="/post-job">{"prepare a job post on EmviApp"}</Link>{". The marketplace helps with hiring; it does not promise to fill your salon's appointment book."}</p>
    </JournalArticle>
  );
}
