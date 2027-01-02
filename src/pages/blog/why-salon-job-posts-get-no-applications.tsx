import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="why-salon-job-posts-get-no-applications">
      <p>{"You posted a job several days ago. The page looks fine, but the inbox is silent. Before writing another ad or deciding nobody wants to work, walk through the process from a candidate's perspective. Sometimes the problem is not a lack of interest; it is that people cannot tell whether the opportunity fits."}</p>
      <p>{"Before concluding that no one wants the job, separate the number of people who see the advertisement from the number who take the next step. That distinction helps you decide what to fix first."}</p>
      <h2>{"Stage one: Can a candidate recognize the role?"}</h2>
      <p>{"\"Help wanted\" can describe almost any position. Name the specific specialty and the actual service duties, then give the city and state. If you require experience with a particular service, explain what is essential and what can be learned. Avoid long lists of unrelated skills that make applicants feel they must do everything."}</p>
      <p>{"A clear example heading is \"Hair stylist — weekend coverage in [city].\" Use your actual city and schedule, not this placeholder. Do not advertise a role your business is not currently trying to fill."}</p>
      <h2>{"Stage two: Is there enough information to decide?"}</h2>
      <p>{"Candidates may be checking several shops while already working. Help them understand where they would work, the schedule requirements, the team and how to ask questions about the terms. Describe the setting honestly instead of claiming that the salon is always busy."}</p>
      <p>{"Look at your post on a phone. Is the application button visible? Does the link lead to the intended form? Can the reader find what they need without sending personal documents prematurely?"}</p>
      <h2>{"Stage three: What happens after someone applies?"}</h2>
      <p>{"If an interested professional reaches out during a busy service, the response may take time. Assign responsibility for reviewing applications and agree internally on a realistic response window. Send a short, useful reply through the appropriate channel. Give the candidate a choice of available interview times and ask whether the role still matches their interests."}</p>
      <p>{"Do not repeatedly contact people who no longer wish to hear from you. A respectful hiring process is part of the reputation of your salon."}</p>
      <h2>{"Stage four: Look at actual counts"}</h2>
      <p>{"Track anonymous totals for listing visits (if available), legitimate inquiries, interview invitations, conversations and confirmed hires. These are stages, not interchangeable numbers. If visits are high and inquiries are low, first examine the description and application path. If inquiries are healthy but interviews do not happen, look at response times and scheduling."}</p>
      <p>{"Change one thing at a time so you can learn what helped. Avoid replacing an accurate vacancy with multiple copies or reposting roles that are already filled."}</p>
      <p>{"Once the role is clear, "}<Link to="/post-job">{"create a salon job post on EmviApp"}</Link>{". If you have a specific specialty in mind, see our "}<Link to="/blog/hiring-hair-stylists">{"hiring hair stylists guide"}</Link>{", "}<Link to="/blog/hire-barbers">{"guide to hiring barbers"}</Link>{", or "}<Link to="/blog/hire-estheticians">{"esthetician hiring guide"}</Link>{"."}</p>
    </JournalArticle>
  );
}
