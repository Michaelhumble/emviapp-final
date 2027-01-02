import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="beauty-industry-resume-no-experience">
      <p>{"You have spent hours practicing, completed courses or learned how to work carefully with clients. Then somebody asks for a resume, and suddenly the page looks empty because you have not held a formal beauty job yet."}</p>
      <p>{"Your first beauty resume is not meant to make you appear experienced when you are not. It should make the skills you actually have easy for a salon, spa or studio to understand. BLS describes specialized training and state requirements across beauty occupations; confirm the qualifications for your intended role through the relevant authority."}</p>
      <h2>{"Start with a clear identity"}</h2>
      <p>{"Use a concise professional heading, your city or preferred area, and a contact method you are comfortable sharing with employers. Do not put your private home address, identification numbers or unrelated personal information into a public portfolio."}</p>
      <p>{"Name the kind of role you are seeking: entry-level hairstylist, nail technician, esthetician, barber or another specialty appropriate to your training. Include your real credential status and availability. If you are still studying, state that honestly, and apply only to roles you are eligible to perform."}</p>
      <h2>{"Make your training specific"}</h2>
      <p>{"\"Beauty school\" tells an employer less than a short list of the services and techniques you have actually practiced. Describe relevant coursework, supervised practice, client communication and preparation routines in your own words."}</p>
      <p>{"You can use other work experience too. A previous customer service job may demonstrate punctuality, handling appointments or responding respectfully to people. Do not claim that it represents years of salon experience."}</p>
      <h2>{"Include a small portfolio"}</h2>
      <p>{"Choose a few examples that demonstrate the abilities a specific role needs. These may be student exercises, mannequin work or projects completed with willing models. Describe your contribution and label practice pieces clearly. If you do not own or have permission to share an image, leave it out."}</p>
      <p>{"A simple portfolio that shows genuine progress is stronger than a collection of photographs that cannot be traced to your work."}</p>
      <h2>{"A resume outline you can adapt"}</h2>
      <ul>
        <li>{"Heading: specialty, city and preferred contact method."}</li>
        <li>{"Summary: one sentence about your training and the role you seek."}</li>
        <li>{"Education and credentials: actual program and status."}</li>
        <li>{"Skills: the services you are trained and authorized to perform."}</li>
        <li>{"Projects or practice: a few specific examples with accurate labels."}</li>
        <li>{"Availability: days, shifts and locations you can realistically cover."}</li>
      </ul>
      <p>{"Before hitting send, reread the employer's actual posting. If it is unclear about training or experience, ask rather than implying you meet requirements you do not. Keep your first application brief and respectful. The FTC advises job seekers to be cautious about offers that request money or personal information."}</p>
      <p>{"Explore "}<Link to="/jobs">{"beauty jobs on EmviApp"}</Link>{" and "}<Link to="/blog/career-guide/beauty-jobs-usa-2025">{"our beauty career search guide"}</Link>{". Your beginning is not something to hide. It is something to explain well."}</p>
    </JournalArticle>
  );
}
