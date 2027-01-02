import React from 'react';
import JournalArticle from '@/components/blog/JournalArticle';

export default function Article() {
  return (
    <JournalArticle articleId="the-future-of-beauty-industry-in-2025">
      <p>{"A trend is an invitation to investigate, not a forecast you have to obey. Owners and artists can make better decisions by asking how a new idea affects customers and everyday work."}</p>
      <h2 id="journal-section-1">{"Test the service idea"}</h2>
      <p>{"Use client inquiries to choose one technique or experience worth exploring. Check whether your team has suitable training and resources. Show examples of actual work in a small test instead of advertising a service before it is ready."}</p>
      <h2 id="journal-section-2">{"Test the technology"}</h2>
      <p>{"Try a tool on a fictional appointment or a sample service menu. Check whether a human can correct an error. NIST's AI risk framework provides a way to think about evaluating and managing such risks."}</p>
      <h2 id="journal-section-3">{"Test the customer experience"}</h2>
      <p>{"Ask a few willing people whether the instructions are clear. Do they know how to contact someone? Do they understand what is an estimate or a confirmed appointment? Make corrections before expanding the process."}</p>
      <h2 id="journal-section-4">{"Test the staffing effect"}</h2>
      <p>{"Does the change give artists more time for clients, or create additional tasks? If a new service creates a real hiring need, describe the skill and shift where you post on EmviApp."}</p>
    </JournalArticle>
  );
}
