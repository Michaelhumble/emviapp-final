import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="makeup-artist-jobs-beyond-weddings">
      <p>{"It is a quiet Monday after a busy wedding weekend. Your kit is organized, your photographs are ready, and the next event is weeks away. Wedding work can be meaningful, but it does not have to define every part of your makeup career. The right next opportunity may require you to show a different side of your skills."}</p>
      <p>{"O*NET's theatrical and performance makeup profile describes work involving collaboration with production teams and adapting makeup for lighting or continuity. That is a different assignment from a bridal appointment. It illustrates why a job search needs to go beyond the broad phrase \"makeup artist.\""}</p>
      <h2>{"Consider different kinds of work"}</h2>
      <ul>
        <li>{"Commercial or editorial assignments may require a portfolio that demonstrates a particular visual brief."}</li>
        <li>{"Theater or screen productions may require collaboration with a larger team and consistent looks across scenes."}</li>
        <li>{"Event work may involve a defined schedule and multiple clients."}</li>
        <li>{"Retail beauty roles can include product demonstrations and client communication."}</li>
      </ul>
      <p>{"These are types of possible work, not a claim that any specific company has an opening. Search the real employer's careers page or an official posting, and confirm the role's requirements."}</p>
      <h2>{"Create a portfolio for the assignment you want"}</h2>
      <p>{"A portfolio for dramatic stage work should not look identical to a portfolio for simple event makeup. Choose a small number of relevant images of work you actually created. State your role accurately, especially when a photographer, another artist or a model helped make the image."}</p>
      <p>{"If you do not have professional project photos yet, build a practice portfolio with willing models and permission to share. Mark practice work as practice. Describe the intended look and how you interpreted the brief. Do not borrow a photograph and present it as your work."}</p>
      <h2>{"Make the assignment clear before agreeing"}</h2>
      <p>{"Ask where the work takes place, when preparation begins, how many looks are expected and who approves changes. Find out which supplies are provided and what setup and cleanup are included. Discuss the written scope and terms in advance, and confirm qualifications appropriate to the work and location."}</p>
      <p>{"If someone asks for an upfront payment or sensitive personal information before a plausible hiring process, independently verify the opportunity. Use official communication channels."}</p>
      <h2>{"Develop a realistic search routine"}</h2>
      <p>{"Choose two types of assignments that match your interests. Build separate searches and save the exact source for each opportunity. When applying, choose relevant portfolio examples instead of sending your entire archive. If there is no answer, keep looking rather than assuming you have been rejected for lack of talent."}</p>
      <p>{"You can "}<Link to="/jobs">{"browse beauty opportunities on EmviApp"}</Link>{", use our "}<Link to="/blog/makeup-artist-jobs">{"makeup artist jobs guide"}</Link>{", and prepare for the next assignment with our "}<Link to="/blog/makeup-artist-kit-checklist">{"kit checklist"}</Link>{". A varied portfolio can help you explain your skills even before the next opening appears."}</p>
    </JournalArticle>
  );
}
