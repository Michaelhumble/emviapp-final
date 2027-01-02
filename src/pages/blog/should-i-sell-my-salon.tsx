import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="should-i-sell-my-salon">
      <p>{"You unlock the salon early and look across the chairs you worked so hard to put there. Once, the room represented a dream. Now it also represents responsibility, unanswered questions, and decisions you may not feel ready to make."}</p>
      <p>{"Whether to continue running a salon or explore selling it is a personal and business decision. A slow month alone cannot answer that question. Nor can a stranger's opinion of your listing. Before making a decision, give yourself space to understand what is really changing."}</p>
      <h2>{"Name the problem without rushing to a solution"}</h2>
      <p>{"Is it fewer completed appointments, difficulty finding staff, operating commitments, a partner's departure, a changing personal schedule or a desire to try something different? More than one issue can be present."}</p>
      <p>{"Create two lists: what you know and what you need to confirm. For example, a decline in your recorded visits is an observation; whether that decline will continue is uncertain. Distinguish an operational problem you want to investigate from a broader decision about your future."}</p>
      <h2>{"Review what your business actually requires"}</h2>
      <p>{"Make a private list of responsibilities: appointments, team coordination, maintenance, customer communication, records and supplies. Which parts require your personal involvement? Which could be organized better with appropriate help? Where are the repeated service gaps?"}</p>
      <p>{"This is not a recommendation to hire, reduce staffing or take on new financial commitments. It is an exercise in understanding the work behind the business before discussing possible choices with qualified advisers."}</p>
      <h2>{"Organize the documents before you need them"}</h2>
      <p>{"The U.S. Small Business Administration provides guidance for owners considering closing or selling a business and emphasizes obtaining appropriate professional assistance. Ask an accountant and attorney what information they would need to review your circumstances and options."}</p>
      <p>{"Gather records privately and make a list of equipment, relevant operating agreements and unanswered questions. Do not share client information, employee details or private business documents on a public listing. A photograph of a beautiful salon is not a substitute for a careful review of the business."}</p>
      <h2>{"Give yourself a decision conversation"}</h2>
      <p>{"Describe what you would want your day-to-day life to look like if you continued operating the salon. Describe what you would want to understand if you explored a sale. Consider practical constraints and discuss them with qualified advisers and people who are appropriately involved."}</p>
      <p>{"You do not need to have a perfect answer to every question before seeking advice. A decision made with clear information is different from one made at the end of a stressful day."}</p>
      <p>{"If you eventually decide to explore a sale, "}<Link to="/salons">{"start by reviewing salon listings on EmviApp"}</Link>{", read our "}<Link to="/blog/pricing-posting-reviews-sell-fast">{"salon listing preparation guide"}</Link>{" and "}<Link to="/blog/salon-for-sale-near-me">{"pre-visit buyer checklist"}</Link>{". The platform offers a way to present a real business opportunity; it does not value a business, guarantee a buyer or determine whether a sale is right for you."}</p>
    </JournalArticle>
  );
}
