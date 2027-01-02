import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="my-salon-is-slow">
      <p>{"The lights are on. The stations are ready. You check your appointment book, and the afternoon is still empty. A slow week feels personal when you have put years of work into a beauty business. But an empty calendar is information, not a verdict on your talent."}</p>
      <p>{"Start by finding out where your clients are disappearing. Then choose a small, measurable action rather than immediately spending more on advertising, discounting every service or hiring someone you cannot keep busy."}</p>
      <p>{"There is a reason to take the problem seriously. The Professional Beauty Association's November 2026 pulse, drawing from the KIM Report, found that salons with one or two stylists had 6.94% lower revenue in October than in the same month the year before. Larger salon groups performed differently. Zenoti's 2026 benchmark also found fewer visits from new guests across the segments it measured. These are industry samples, not a prediction for your own shop."}</p>
      <h2>{"Day one: Find the empty part of your calendar"}</h2>
      <p>{"Use your last four comparable weeks, not just one frustrating afternoon. Write down available appointment hours, completed service hours, inquiries, new clients, returning clients and cancellations. Use totals rather than customer names."}</p>
      <p>{"For example, if you had forty hours of service capacity and completed twenty-four hours of services, your utilization was sixty percent. This is a fictional illustration, not an industry target. Look at which days and services are empty. A cancellation problem needs a different solution from a shortage of new inquiries."}</p>
      <h2>{"Day two: Check what a new customer actually sees"}</h2>
      <p>{"On your phone, find your existing business profile as a customer would. Is the address correct? Are current hours, services and booking instructions clear? Can someone understand what you specialize in without scrolling through old photos? Google explains that accurate business information helps it match local searches."}</p>
      <p>{"Update only the information you can confirm. Use photographs of your own work with permission, not stock imagery presented as your customers. Ask someone unfamiliar with your salon to try to find its booking instructions. Fix the first point of confusion before investing in another campaign."}</p>
      <h2>{"Day three: Give past clients a reason to return"}</h2>
      <p>{"Clients who already know your work may appreciate an easy way to book again. Use your existing, permitted communication channels to share real availability with clients who have agreed to hear from you. Keep it useful and optional, not a stream of repeated messages."}</p>
      <p>{"Sample: \"We have a few openings this week if you would like to refresh your style. Let us know if you'd like to see available times.\" Do not send this to an unauthorized list or pressure someone who declines."}</p>
      <h2>{"Day four: Choose one service to highlight"}</h2>
      <p>{"Pick a service that matches your team's strengths and the availability you actually have. A hairstylist might show an example of a maintenance trim, an esthetician could explain the steps of a cosmetic consultation, and a nail artist could photograph a simple finished design. A barber might highlight an available weekday appointment. Explain how to request the service, without guaranteeing outcomes."}</p>
      <p>{"Publish one truthful example using your own work and a direct booking instruction. Avoid blanket discounts made out of panic; understand the time and supplies required before changing service prices."}</p>
      <h2>{"Day five: Look at the handoff"}</h2>
      <p>{"When someone asks a question, who replies? How quickly can they get an appointment? Is someone responsible for calls when the team is serving clients? Look at missed inquiries, duplicate replies and booking friction. Set a simple responsibility for answering during business hours."}</p>
      <p>{"Do not assume more staff is the answer. If appointment demand is consistently higher than the service capacity you can cover, define the precise specialty and time you need. If the schedule is mostly empty, focus on demand and retention first."}</p>
      <h2>{"Days six and seven: Measure what improved"}</h2>
      <p>{"Repeat your original tally at the end of the week. Compare total inquiries, booked appointments, completed visits and repeat visits. Track which change customers actually used. A view or a like is not a completed appointment."}</p>
      <p>{"Keep the improvement that helped, change the action that did not, and repeat the comparison next week. If persistent business pressures are serious, seek qualified business guidance rather than treating a short marketing experiment as a rescue guarantee."}</p>
      <p>{"If your review identifies a genuine staffing gap, "}<Link to="/post-job">{"prepare a job post on EmviApp"}</Link>{" with the specialty, schedule and responsibilities. If you are an artist exploring another workplace, "}<Link to="/jobs">{"browse beauty jobs"}</Link>{". For more ideas, see "}<Link to="/blog/salon-marketing-2025">{"salon marketing that helps customers make a decision"}</Link>{". EmviApp is a marketplace for beauty work and salon opportunities, not a promise of new bookings."}</p>
    </JournalArticle>
  );
}
