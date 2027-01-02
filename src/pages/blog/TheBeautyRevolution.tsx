import React from 'react';
import JournalArticle from '@/components/blog/JournalArticle';

export default function Article() {
  return (
    <JournalArticle articleId="the-beauty-revolution">
      <p>{"EmviApp's goal is simple: help beauty professionals and salon owners communicate about work and business opportunities. A good marketplace should make the next step easier without pretending that every listing leads to a transaction."}</p>
      <h2 id="journal-section-1">{"For the artist"}</h2>
      <p>{"Someone searching for a role should be able to compare the location, service, schedule and application instructions. If something is missing, the artist should be free to ask questions before making a decision."}</p>
      <h2 id="journal-section-2">{"For the owner"}</h2>
      <p>{"A salon with a hiring need should describe the role plainly, distinguish several positions and keep the listing accurate. Someone selling a salon should be able to introduce the actual business without putting confidential records into a public post."}</p>
      <h2 id="journal-section-3">{"For a future assistant"}</h2>
      <p>{"An automated helper should identify itself, ask only what it needs, and separate a draft from an action that truly happened. A person should be able to confirm details and decide whether to proceed. This is a product aspiration, not a claim about every feature being available today."}</p>
      <h2 id="journal-section-4">{"Explore the marketplace"}</h2>
      <p>{"Start with the area that is relevant to you on EmviApp. Tell us what is unclear or missing. Trust comes from demonstrating what works and being honest about what still needs improvement."}</p>
    </JournalArticle>
  );
}
