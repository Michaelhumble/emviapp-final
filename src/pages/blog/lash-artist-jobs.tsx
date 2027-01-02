import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="lash-artist-jobs">
      <p>{"If you love lash work, finding the right studio is about more than finding an empty bed. You want the time and support to do the services you are qualified for, a clear appointment schedule and a team that communicates well when clients are running late."}</p>
      <h2>{"Know the kind of service you want to offer"}</h2>
      <p>{"Lash and brow menus can include a variety of services. Do not assume that a course certificate authorizes every service everywhere. The California Board of Barbering and Cosmetology's bulletin on lashes and brows distinguishes among services and the credentials applicable in that state. Elsewhere, check the rules with the relevant licensing authority. Before searching, list the services you are trained and authorized to perform and those you are still learning."}</p>
      <h2>{"Ask about a typical day"}</h2>
      <p>{"How many appointments are typically scheduled? Who handles booking changes and answers basic customer questions? Is time reserved for consultation and room transitions? Ask what products and supplies are provided, how new professionals are introduced to clients, and who is available when questions arise."}</p>
      <h2>{"Bring a small, honest portfolio"}</h2>
      <p>{"Show permitted photographs of actual work you performed. Include the service name, the intended outcome and any context needed to understand the image. Keep training examples separate from client work. Avoid filters that change the apparent result and do not use another artist's photos or AI imagery as evidence of your own technique."}</p>
      <h2>{"Before accepting, clarify the details"}</h2>
      <ul>
        <li>{"Confirm the location, service responsibilities and expected hours."}</li>
        <li>{"Ask how appointments, cancellations and client communication are handled."}</li>
        <li>{"Review which tools and materials are supplied."}</li>
        <li>{"Discuss onboarding, professional guidance and the written working arrangement."}</li>
        <li>{"Verify the applicable credential requirements independently."}</li>
      </ul>
      <p>{"A good studio should help you understand the role before asking you to commit. Read our "}<Link to="/blog/lash-artist-portfolio">{"lash portfolio guide"}</Link>{" and compare "}<Link to="/jobs">{"beauty job listings on EmviApp"}</Link>{". The goal is to find work where you can grow honestly, not to rush into an opening because the studio looks beautiful."}</p>
    </JournalArticle>
  );
}
