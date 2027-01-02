import React from 'react';
import JournalArticle from '@/components/blog/JournalArticle';

export default function Article() {
  return (
    <JournalArticle articleId="ai-marketing-beauty-industry">
      <p>{"A salon owner does not need a robot running the whole business. Start with the repetitive part of marketing that takes time away from customers, then keep a person responsible for everything the customer sees."}</p>
      <h2 id="journal-section-1">{"Pick a job that has a clear finish line"}</h2>
      <p>{"Try drafting a bilingual caption for a real photo of your work, organizing service descriptions, or summarizing common appointment questions. Give the tool confirmed details such as opening hours and service names; do not invite it to invent a promotion or a customer story."}</p>
      <h2 id="journal-section-2">{"Create a review step"}</h2>
      <p>{"Before sharing a caption, check the photo permission, spelling, offer dates, and the tone in both languages. Read it aloud. If you wouldn't say the words to a customer in your salon, rewrite them. Keep appointment records and private client details out of public writing prompts."}</p>
      <h2 id="journal-section-3">{"Measure the right result"}</h2>
      <p>{"For one week, record the time spent preparing content and the genuine inquiries that follow. Separate a message asking for a price from an appointment actually booked. If automation saves time but confuses customers, revise the process before expanding it."}</p>
      <h2 id="journal-section-4">{"Try this first"}</h2>
      <p>{"Take an existing service description, ask AI for a short explanation in English and Vietnamese, then compare both against the actual service. NIST's AI risk framework is a useful starting point for thinking about responsible AI use."}</p>
    </JournalArticle>
  );
}
