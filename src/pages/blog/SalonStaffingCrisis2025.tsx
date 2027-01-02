import React from 'react';
import JournalArticle from '@/components/blog/JournalArticle';

export default function Article() {
  return (
    <JournalArticle articleId="salon-staffing-crisis-2025">
      <p>{"A staffing conversation becomes more productive when the owner can point to a clear coverage gap. Make a weekly worksheet by service and shift before recruiting."}</p>
      <h2 id="journal-section-1">{"Draw the week"}</h2>
      <p>{"Create one row for each day and columns for the services that require distinct skills. Record which staff are scheduled and which blocks have no coverage. BLS occupational guides note that beauty jobs can have varied schedules; your own worksheet describes your business, not the national market."}</p>
      <h2 id="journal-section-2">{"Compare against actual requests"}</h2>
      <p>{"Add a note for requests that could not be served, without recording private client details in the staffing sheet. Look for repeat gaps: for example, whether closing shifts or a particular service are consistently difficult."}</p>
      <h2 id="journal-section-3">{"Decide what can change"}</h2>
      <p>{"Ask the team which adjustments are practical. If the schedule can be rearranged, confirm the new arrangement; if a role is truly missing, write the required service, shift, location and number of positions."}</p>
      <h2 id="journal-section-4">{"Track the vacancy separately"}</h2>
      <p>{"Record when the job was posted, questions from interested applicants, interviews and whether the need has been filled. EmviApp is one option for posting the actual role, not evidence of a nationwide staffing crisis."}</p>
    </JournalArticle>
  );
}
