import React from 'react';
import JournalArticle from '@/components/blog/JournalArticle';

export default function Article() {
  return (
    <JournalArticle articleId="spa-design-trends-2025">
      <p>{"The strongest design decisions serve both guests and the team. A peaceful lobby is easy to admire, but the daily experience also depends on how people and supplies move through the space."}</p>
      <h2 id="journal-section-1">{"Follow a guest's path"}</h2>
      <p>{"Walk from the entrance to reception, the service room and checkout. Identify places where guests might be unsure where to go or where private conversations can be overheard. Try plain signs and a clear greeting area before changing the whole layout."}</p>
      <h2 id="journal-section-2">{"Follow the artist's path"}</h2>
      <p>{"Ask staff to point out where supplies are hard to reach or where they cross other people's work. Sketch a daily setup and reset routine. Plan storage around the items used in each room, keeping required practices and product guidance in mind."}</p>
      <h2 id="journal-section-3">{"Choose finishes with the work in mind"}</h2>
      <p>{"Compare sample materials for maintenance, lighting and durability. Keep a consistent palette, and test light at the actual work position. Consult appropriate professionals about planned building or service-area changes."}</p>
      <h2 id="journal-section-4">{"Start with one room"}</h2>
      <p>{"Choose a single improvement and ask staff and guests for feedback. Photograph the finished space with permission and make sure the listing represents the actual business. When hiring, explain the environment and the services that are offered."}</p>
    </JournalArticle>
  );
}
