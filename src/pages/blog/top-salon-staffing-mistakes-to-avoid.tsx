import React from 'react';
import JournalArticle from '@/components/blog/JournalArticle';

export default function Article() {
  return (
    <JournalArticle articleId="top-salon-staffing-mistakes-to-avoid">
      <p>{"If staffing problems repeat, look for a process that is missing rather than blaming individual artists. Here are seven checkpoints for an owner to use while planning a shift or a new hire."}</p>
      <h2 id="journal-section-1">{"Before the job is posted"}</h2>
      <p>{"Mistake one is mixing multiple jobs in a single vague description. Mistake two is offering a schedule that has not been agreed internally. Mistake three is leaving the application method unclear. Fix all three before publishing."}</p>
      <h2 id="journal-section-2">{"During the interview"}</h2>
      <p>{"Mistake four is reviewing only attractive portfolio photos without asking how the work was done. Mistake five is failing to discuss who provides supplies, assigns appointments and handles schedule changes. Explain the everyday environment and ask job-related questions."}</p>
      <h2 id="journal-section-3">{"On the first day"}</h2>
      <p>{"Mistake six is expecting a new artist to guess the salon's routine. Name a contact who can help and explain the setup. Mistake seven is waiting until there is a conflict to ask for feedback. Schedule a short conversation after the first week."}</p>
      <h2 id="journal-section-4">{"Use the checklist on an actual opening"}</h2>
      <p>{"Before posting on EmviApp, ask a coworker to read the role and tell you what is missing. Update the post if the shift changes or the role is filled."}</p>
    </JournalArticle>
  );
}
