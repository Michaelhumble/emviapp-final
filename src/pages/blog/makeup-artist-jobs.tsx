import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="makeup-artist-jobs">
      <p>{"Makeup artistry can be an intensely personal craft. One artist might enjoy natural bridal looks, another carefully planned studio work, and another the fast pace of backstage production. A focused search begins by deciding what you want to create and in which environment."}</p>
      <h2>{"Identify your kind of opportunity"}</h2>
      <p>{"O*NET describes theatrical and performance makeup work as including collaboration about desired effects and reproducing appearances for continuity. Those tasks apply to that occupation specifically, not every makeup artist job. Bridal, salon, freelance and production opportunities have different expectations. Identify the setting you want and accurately describe your relevant skills."}</p>
      <h2>{"Choose listings that explain the actual work"}</h2>
      <p>{"Check whether the role is based in a studio, at an event venue or involves travel. Clarify who supplies the kit, manages bookings and coordinates with other artists. Ask the hiring business whether the opportunities are ongoing, occasional or tied to a particular project."}</p>
      <h2>{"Prepare a portfolio that answers questions"}</h2>
      <p>{"Use permission-based photographs of makeup you actually applied. Label staged practice and collaborative work accurately. For event work, show looks that reflect the type of client or assignment you want to serve. If you hope to work in productions, include relevant examples that demonstrate how you plan and maintain an appearance."}</p>
      <h2>{"Questions worth asking"}</h2>
      <ul>
        <li>{"Where and when would the work take place?"}</li>
        <li>{"What kinds of looks and assignments need coverage?"}</li>
        <li>{"Who supplies products, equipment and workspace?"}</li>
        <li>{"How are schedule changes and travel handled?"}</li>
        <li>{"What are the written working arrangements and next steps?"}</li>
        <li>{"Which local qualifications or credentials apply to the services?"}</li>
      </ul>
      <h2>{"Take the next step"}</h2>
      <p>{"Write down what you know and what you need to clarify. Avoid treating a beautiful portfolio or an exciting project name as proof that a specific opportunity is a good fit. Where licensing or service authorization is relevant, check with the appropriate authority."}</p>
      <p>{"Browse "}<Link to="/jobs">{"EmviApp beauty jobs"}</Link>{", and use our "}<Link to="/blog/makeup-artist-kit-checklist">{"makeup kit planning guide"}</Link>{" to prepare for a conversation about the practical side of the work."}</p>
    </JournalArticle>
  );
}
