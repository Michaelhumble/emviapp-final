import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="hire-spa-professionals">
      <p>{"Imagine a spa with several beautifully prepared rooms but too few professionals to use them when customers request an appointment. The answer is not necessarily to advertise for every kind of specialist. Start by understanding the type of appointment request the team cannot accommodate."}</p>
      <h2>{"Map services to available hours"}</h2>
      <p>{"List your offered services, the rooms or equipment they require and the professional credentials needed. Then note the actual shifts when demand cannot be accommodated. BLS describes massage therapists as working in different settings and equipment arrangements. Those differences matter when describing a vacancy. Verify relevant credential requirements."}</p>
      <h2>{"Be specific about the position"}</h2>
      <p>{"State whether the role involves massage therapy, permitted skincare services, guest coordination or another defined responsibility. Do not bundle unrelated duties into a vague “spa specialist” listing. Describe the city, work schedule, equipment support, service expectations and onboarding arrangements. Let applicants know what relevant training and work history to provide."}</p>
      <h2>{"Interview with useful scenarios"}</h2>
      <p>{"Ask each candidate how they would communicate if a booking needs to be adjusted, which services match their training, and how they would ask a supervisor for help when an issue is outside their role. Keep questions tied to the work. Verify professional credentials independently and describe the arrangement in writing."}</p>
      <h2>{"Welcome the new professional"}</h2>
      <ul>
        <li>{"Identify their room and equipment support."}</li>
        <li>{"Introduce them to the team and approved booking system."}</li>
        <li>{"Discuss service and appointment boundaries."}</li>
        <li>{"Explain how to communicate delays or supply problems."}</li>
        <li>{"Set a time for a first-week conversation."}</li>
      </ul>
      <p>{"A strong hiring process respects both the guest and the professional. "}<Link to="/post-job">{"Post a spa opening on EmviApp"}</Link>{" after your responsibilities are clear. Share the "}<Link to="/blog/massage-therapist-jobs">{"massage therapist job questions"}</Link>{" with candidates who want to prepare."}</p>
    </JournalArticle>
  );
}
