import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="hair-colorist-portfolio">
      <p>{"A color portfolio should make a future employer understand your choices, not just admire the final picture. One thoughtful example of a result you achieved can say more than a dozen heavily edited photographs."}</p>
      <h2>{"Choose examples that answer real hiring questions"}</h2>
      <p>{"Start with the type of work you want more of. If you want to specialize in lived-in color, include representative work you have actually completed. If you are applying for a role in a general salon, include a variety of services that reflect your current skills. O*NET identifies hair coloring and client-related records among common tasks in hairdressing; an organized portfolio can make those skills easier to discuss."}</p>
      <h2>{"Give each example context"}</h2>
      <p>{"For every image you have permission to share, write a short note explaining the client's requested look without revealing private information, the service you performed and any limits that affected the result. A before-and-after pair is helpful when both photographs were taken under similar lighting. Do not enhance the color electronically in a way that changes the apparent result."}</p>
      <ul>
        <li>{"Label training work separately from client appointments."}</li>
        <li>{"Include the role you actually performed on collaborative projects."}</li>
        <li>{"Show texture and finish from useful angles."}</li>
        <li>{"Remove faces, booking screens and background details if sharing permission does not cover them."}</li>
        <li>{"Never use generated images or another artist's pictures as proof of your own experience."}</li>
      </ul>
      <h2>{"Prepare a hiring conversation"}</h2>
      <p>{"An owner may ask what you would do if the requested look is not realistic in one session. Answer in terms of how you would consult, communicate and work within your training and the salon's procedures. Do not pretend to have expertise you do not have."}</p>
      <h2>{"Keep it small enough to maintain"}</h2>
      <p>{"Review the portfolio regularly. Remove examples that no longer represent the services you offer and replace them with current, permission-based work. A well-organized folder can make an interview easier even if you have not yet built a website."}</p>
      <p>{"Once your portfolio reflects the work you want, compare "}<Link to="/blog/hair-stylist-jobs">{"hair stylist opportunities"}</Link>{" and browse "}<Link to="/jobs">{"EmviApp jobs"}</Link>{". Your photographs should help a conversation begin, not substitute for it."}</p>
    </JournalArticle>
  );
}
