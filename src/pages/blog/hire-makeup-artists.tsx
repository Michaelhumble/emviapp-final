import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="hire-makeup-artists">
      <p>{"An owner or event coordinator may need a makeup artist for a specific day or may want to build a regular team. A useful opportunity explains which situation it is. If a candidate cannot tell whether the work is recurring, what look is expected or where the appointment will happen, the posting needs more detail."}</p>
      <h2>{"Define the assignment"}</h2>
      <p>{"Describe the planned work in plain language. Are you looking for a professional who specializes in bridal makeup, a studio artist for portrait sessions or someone with experience in a production setting? O*NET's theatrical makeup description emphasizes planning desired effects and maintaining continuity. That is a helpful example of how specific the brief can be, rather than a requirement for every makeup role."}</p>
      <h2>{"Write a listing someone can act on"}</h2>
      <p>{"Include the work location, time window or expected schedule, number of assignments if known, the service style and the workspace provided. Explain whether the artist is expected to bring a kit or travel and who handles communication with the clients or team. List any applicable credential requirements after checking local rules."}</p>
      <h2>{"Interview around the actual brief"}</h2>
      <p>{"Ask each candidate to show relevant work they actually completed and are authorized to share. Discuss what the person would need to know before agreeing to the assignment, how they communicate changes and how their work fits alongside hair stylists or other professionals. Choose work-related criteria and do not request personal information unrelated to the role."}</p>
      <h2>{"Set up a reliable handoff"}</h2>
      <ul>
        <li>{"Identify the person responsible for the schedule."}</li>
        <li>{"Confirm the agreed services and work location."}</li>
        <li>{"Clarify the workspace, products and travel arrangements."}</li>
        <li>{"Share approved references for the requested look."}</li>
        <li>{"Confirm the terms and next steps in writing."}</li>
      </ul>
      <p>{"A clear brief helps prevent confusion on the day of the booking. "}<Link to="/post-job">{"Post your makeup artist opportunity on EmviApp"}</Link>{" when the details are ready, or review the "}<Link to="/blog/makeup-artist-jobs">{"makeup artist job search checklist"}</Link>{" to see what candidates may ask."}</p>
    </JournalArticle>
  );
}
