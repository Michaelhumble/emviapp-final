import React from 'react';
import JournalArticle from '@/components/blog/JournalArticle';

export default function Article() {
  return (
    <JournalArticle articleId="5-star-reviews">
      <p>{"A useful salon review describes the real experience, even when a guest has something to criticize. The goal is to help future customers make an informed decision and give the owner feedback worth listening to."}</p>
      <h2 id="journal-section-1">{"Invite feedback without a condition"}</h2>
      <p>{"After a service, you can offer a convenient way for customers to leave an honest review. Google's Business Profile guidance says reviews should be based on real experiences and prohibits offering rewards in exchange for reviews. Do not make a discount depend on stars or ask only happy customers."}</p>
      <h2 id="journal-section-2">{"Make the request simple"}</h2>
      <p>{"Try a short sentence: If you would like to share your experience, we appreciate honest feedback. Use a legitimate review link and let the customer decide. Don't ask them to write a review on a device you control."}</p>
      <h2 id="journal-section-3">{"Reply to the issue, not the rating"}</h2>
      <p>{"Thank someone for explaining their visit. If there was a concern, acknowledge it without discussing personal appointment details in public. Offer a private way to follow up if appropriate."}</p>
      <h2 id="journal-section-4">{"Turn recurring feedback into work"}</h2>
      <p>{"Keep a short internal list of recurring questions or complaints and make a concrete improvement. When the problem is missed appointments or insufficient staffing, review the schedule and consider posting a specific job opening."}</p>
    </JournalArticle>
  );
}
