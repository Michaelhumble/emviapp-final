import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="beauty-job-offer-red-flags">
      <p>{"An employer messages you to say a job is yours. The offer sounds exciting, but the business name is abbreviated, the start date keeps changing and the person wants you to pay for supplies before you have seen the workplace. Wanting to find a job quickly does not mean you have to act quickly on every offer."}</p>
      <p>{"The Federal Trade Commission warns that job scams may appear on the same channels as legitimate advertisements and may seek money or personal information. Treat verification as a normal part of the search, not a sign that you are being difficult."}</p>
      <h2>{"First check the employer and role"}</h2>
      <p>{"Look for the business's official website or other established public presence. Does the location match the posting? Is the person using an official application channel? A business can have a limited online presence and still be legitimate; what matters is whether you can independently confirm who is offering the role."}</p>
      <p>{"If an employer sends a link, take a moment to verify the destination before entering information. A copied logo or attractive image is not confirmation. Use the established application process, not an unexpected request through an unfamiliar service."}</p>
      <h2>{"Look for unclear or inconsistent details"}</h2>
      <p>{"Ask for the actual job title, work location, services, start expectations and schedule. Confirm whether the offer is a staff role, an independent business opportunity or a shared workspace arrangement. If a detail changes, ask why and have the updated terms explained before making a decision."}</p>
      <p>{"A genuine opening should give you an opportunity to ask questions. An advertisement that describes unlimited earnings or guarantees without details deserves additional scrutiny."}</p>
      <h2>{"Protect your information and money"}</h2>
      <p>{"Do not pay a person simply to obtain the promise of a job. Be especially cautious if you are sent an unexpected check and asked to forward money, purchase equipment through a stranger, or share account credentials. The FTC documents these as common patterns in employment scams."}</p>
      <p>{"There are situations where an actual employer may need appropriate onboarding information after hiring. Use a verified, secure process and obtain qualified assistance if you are unsure. Do not send sensitive documents over an unverified channel."}</p>
      <h2>{"Make a decision record"}</h2>
      <p>{"Save the original posting, employer identity, the date you confirmed availability, and the non-sensitive details you have been told. Write down outstanding questions. If the business cannot resolve important inconsistencies or you feel pressured to act immediately, step back and explore other options."}</p>
      <p>{"EmviApp is a discovery marketplace, not a substitute for your own verification. "}<Link to="/jobs">{"Browse beauty jobs"}</Link>{" and compare documented details using "}<Link to="/blog/nail-artists-best-jobs">{"our salon job offer checklist"}</Link>{". If a salon role fits your specialty, ask to confirm the exact schedule and duties before accepting. If you believe you encountered a scam, the FTC offers official reporting resources linked below."}</p>
    </JournalArticle>
  );
}
