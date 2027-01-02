import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="lash-artist-portfolio">
      <p>{"A lash portfolio does not need hundreds of pictures. It needs to show an employer or client what you can actually do. The strongest images are understandable when someone looks at them without your explanation, and the accompanying notes add important context."}</p>
      <h2>{"Show a deliberate range"}</h2>
      <p>{"Choose examples that relate to the services you are qualified to offer. If you are starting out, label work done during training clearly. An experienced artist may choose examples showing different requested looks, provided the images are of work they performed and they have appropriate permission to use them."}</p>
      <h2>{"Use consistent, honest photographs"}</h2>
      <p>{"Take photographs under comparable lighting and avoid excessive retouching. Keep the camera angle consistent when comparing two pictures. Remove any personal background information that is not needed. Do not imply that a photo represents an actual client if it is a training model or a staged example. This article's generated cover is illustrative, not evidence of any artist's service."}</p>
      <p>{"For each example, note:"}</p>
      <ul>
        <li>{"The service and requested look."}</li>
        <li>{"Whether the work was training or client work."}</li>
        <li>{"Your own contribution if another artist was involved."}</li>
        <li>{"What you would discuss with a client before agreeing to a similar design."}</li>
        <li>{"Permission and any limits on where the image may be shared."}</li>
      </ul>
      <h2>{"Let the portfolio support your qualifications"}</h2>
      <p>{"The California Board of Barbering and Cosmetology publishes separate guidance for eyelash and eyebrow services. Verify authorization in your jurisdiction. A portfolio is not proof of a license, and attractive images should not be used to suggest expertise outside your training."}</p>
      <h2>{"Review it with an interviewer"}</h2>
      <p>{"Ask which examples relate most closely to the studio's needs. If it offers a service you have not performed, say so. Employers can then discuss any relevant onboarding arrangements rather than relying on assumptions."}</p>
      <p>{"When you're ready, use the "}<Link to="/blog/lash-artist-jobs">{"lash studio job checklist"}</Link>{" and browse "}<Link to="/jobs">{"EmviApp jobs"}</Link>{". Quality beats quantity when the purpose is to build trust."}</p>
    </JournalArticle>
  );
}
