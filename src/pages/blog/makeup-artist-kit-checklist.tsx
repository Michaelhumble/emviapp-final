import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="makeup-artist-kit-checklist">
      <p>{"The day before a makeup booking, a few minutes of preparation can make tomorrow's conversation calmer. A professional kit is not about owning every product on the market. It is about knowing what the assignment calls for, what you have, and what the venue or team expects you to bring."}</p>
      <h2>{"Start with the brief"}</h2>
      <p>{"Ask what appearance the client or production needs, where the work will take place and whether the lighting or setting matters for the assignment. O*NET's theatrical makeup profile includes evaluating venue and lighting characteristics and maintaining supplies. A bridal appointment or portrait session may have a different brief, but advance communication is useful across settings."}</p>
      <h2>{"Make your own assignment checklist"}</h2>
      <ul>
        <li>{"Confirm the agreed look, appointment time and location."}</li>
        <li>{"List the products, tools and portable workspace you are expected to bring."}</li>
        <li>{"Check the condition and availability of supplies under appropriate professional procedures."}</li>
        <li>{"Identify what the venue provides, including lighting and working space."}</li>
        <li>{"Confirm who coordinates changes if the event timetable moves."}</li>
      </ul>
      <p>{"Avoid sharing private customer information in your public portfolio or across unapproved systems. Follow relevant professional requirements and product instructions; this is an organization guide, not a product safety or sanitation protocol."}</p>
      <h2>{"Plan for travel without overpacking"}</h2>
      <p>{"Arrange the kit by the actual work expected, rather than by every conceivable look. Think about loading, access to the venue and where items can be safely stored. If you will be part of a team, confirm which professional is responsible for each person or assignment."}</p>
      <h2>{"Review after the booking"}</h2>
      <p>{"Make a note of which supplies were needed, what was missing and which parts of the setup took longer than expected. Do not record unnecessary private client details. Adjust your preparation list for the next comparable assignment."}</p>
      <p>{"Explore "}<Link to="/blog/makeup-artist-jobs">{"makeup artist job options"}</Link>{" and "}<Link to="/jobs">{"browse EmviApp jobs"}</Link>{" when you are ready to seek more opportunities. An organized kit can support your professionalism, but it cannot replace your training or the clarity of the agreed work."}</p>
    </JournalArticle>
  );
}
