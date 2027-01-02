import React from 'react';
import JournalArticle from '@/components/blog/JournalArticle';

export default function Article() {
  return (
    <JournalArticle articleId="wedding-hair-makeup-checklist-2025">
      <p>{"A wedding morning runs more smoothly when the schedule is shared before the first person sits down. Use this checklist to organize the people, time and style preferences without promising a fixed timeline for every event."}</p>
      <h2 id="journal-section-1">{"Before choosing an artist"}</h2>
      <p>{"Collect a few reference looks and explain what you like about them. Share the ceremony time, getting-ready location and size of the group with potential artists. Request a clear description of what's included and any travel or additional service arrangements."}</p>
      <h2 id="journal-section-2">{"Before the trial"}</h2>
      <p>{"Bring inspiration and relevant accessories. Talk through the intended look, what is comfortable, and timing. Keep reference photos for your own planning and ask permission before sharing photos of anyone else."}</p>
      <h2 id="journal-section-3">{"Before the wedding day"}</h2>
      <p>{"Work backward from the time everyone must be ready. Agree on the order of services, arrival time, setup space and who communicates changes. Give the artist a single point of contact so the couple does not have to coordinate every question."}</p>
      <h2 id="journal-section-4">{"For beauty professionals"}</h2>
      <p>{"Write your availability and service specialties clearly, explain what is confirmed versus tentative, and make sure timing matches the actual team. Use EmviApp if you need to connect with additional beauty talent for your studio."}</p>
    </JournalArticle>
  );
}
