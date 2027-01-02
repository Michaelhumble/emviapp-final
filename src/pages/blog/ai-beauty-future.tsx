import React from 'react';
import JournalArticle from '@/components/blog/JournalArticle';

export default function Article() {
  return (
    <JournalArticle articleId="ai-beauty-future">
      <p>{"Imagine an artist finishing a color service while the phone rings. Technology can help keep routine questions from interrupting the experience. The most valuable version of AI supports the artist rather than replacing the relationship."}</p>
      <h2 id="journal-section-1">{"Make handoffs clear"}</h2>
      <p>{"An assistant can collect the kind of service requested, preferred time and language. A staff member should confirm availability before a promise is made. If a customer asks about an unexpected reaction or a complex service, send the question to a qualified person rather than letting software guess."}</p>
      <h2 id="journal-section-2">{"Give customers a choice"}</h2>
      <p>{"Some people want to chat; others want a call or a person at the front desk. Clearly identify an automated assistant and provide a way to reach staff. Don't treat an unanswered chat as permission to keep contacting someone."}</p>
      <h2 id="journal-section-3">{"Keep decisions with the business"}</h2>
      <p>{"A system can organize inquiries, but it should not invent prices, approve a listing, or make an irreversible decision without the relevant authorization. Maintain a way to pause a workflow and review its records."}</p>
      <h2 id="journal-section-4">{"Test before rollout"}</h2>
      <p>{"Use fictional customers first: a new appointment, an unclear request, a cancellation, and a request to speak to a person. Record what the tool understood and what it actually did. NIST's framework offers background for evaluating AI risks."}</p>
    </JournalArticle>
  );
}
