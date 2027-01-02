import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="esthetician-studio-workstation">
      <p>{"A carefully arranged room can feel calming to a visitor. Yet an attractive room is only one piece of the experience. The work becomes more predictable when each professional knows what should happen before a client arrives and what to record before leaving."}</p>
      <h2>{"Start with a shared appointment flow"}</h2>
      <p>{"O*NET describes skincare work as including client information records and maintaining equipment and work areas. Those responsibilities involve more than providing a service. Review the studio's approved procedures and decide who handles consultation, customer arrivals and transitions. The following checklist is for organizing work, not a substitute for sanitation standards, professional training or healthcare advice."}</p>
      <h2>{"Prepare the station"}</h2>
      <p>{"Assign an area for approved supplies, a clearly identified storage place for used materials and a way to flag missing products. Consult your studio's documented procedures and applicable standards for how items are used, cleaned or replaced. Keep client-facing materials accessible without exposing another client's information."}</p>
      <h2>{"Make the handoff private and useful"}</h2>
      <p>{"If a client returns for another permitted cosmetic service, the team may need to know the agreed service, client preferences and appointment details. Keep necessary records in the studio's approved system with appropriate access. Do not put private information on a public whiteboard or post client photographs without permission."}</p>
      <p>{"A simple operational checklist:"}</p>
      <ul>
        <li>{"Confirm the correct booking and designated service."}</li>
        <li>{"Check that the room and required materials are ready under the studio's procedures."}</li>
        <li>{"Confirm who communicates with the next guest if an appointment is running late."}</li>
        <li>{"Record only the information needed for the permitted work."}</li>
        <li>{"Notify the designated person of supply or equipment problems."}</li>
      </ul>
      <h2>{"Improve one transition at a time"}</h2>
      <p>{"If delays occur, identify whether the issue is unclear assignments, missing supplies or an unrealistic booking schedule. Adjust the workflow and observe the next few appointments before making another change."}</p>
      <p>{"If the schedule still needs an additional professional, "}<Link to="/blog/hire-estheticians">{"write a clear esthetician job listing"}</Link>{" and use "}<Link to="/post-job">{"EmviApp to post the role"}</Link>{". A well-planned workstation helps a new team member start with confidence."}</p>
    </JournalArticle>
  );
}
