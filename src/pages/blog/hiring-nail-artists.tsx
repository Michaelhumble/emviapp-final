import React from 'react';
import JournalArticle from '@/components/blog/JournalArticle';

export default function Article() {
  return (
    <JournalArticle articleId="hiring-nail-artists">
      <p>{"A technician who is excellent at detailed nail art may not be the same person you need for a busy pedicure schedule. Start with the work, not with an undefined idea of the perfect artist."}</p>
      <h2 id="journal-section-1">{"Create a role scorecard"}</h2>
      <p>{"List required services, expected shifts, communication needs and the credentials relevant to the position. Distinguish essential skills from techniques the team can help someone learn. The BLS occupational guide is useful background on the profession."}</p>
      <h2 id="journal-section-2">{"Review the person's own work"}</h2>
      <p>{"Ask for a small selection of examples that match your services. Invite the artist to explain what they did, how long they took and what they would change next time. If you arrange a practical assessment, discuss its scope and terms in advance and confirm applicable requirements."}</p>
      <h2 id="journal-section-3">{"Ask the same job-related questions"}</h2>
      <p>{"How does the artist handle a changed appointment, explain a service to a client or ask for help with a technique? Use the same relevant criteria for candidates instead of relying on irrelevant personal details."}</p>
      <h2 id="journal-section-4">{"Agree on the next step"}</h2>
      <p>{"Confirm the schedule and work arrangement, answer questions and explain how you will follow up. An accurate listing on EmviApp makes it easier to begin this conversation."}</p>
    </JournalArticle>
  );
}
