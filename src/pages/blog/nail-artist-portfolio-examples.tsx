import React from 'react';
import JournalArticle from '@/components/blog/JournalArticle';

export default function Article() {
  return (
    <JournalArticle articleId="nail-artist-portfolio-examples">
      <p>{"A good portfolio shows what an artist can actually do. It does not have to look like a magazine shoot, but each example should be representative, easy to view and your own work."}</p>
      <h2 id="journal-section-1">{"Build a balanced set"}</h2>
      <p>{"Choose a clean classic manicure, a finish that shows shaping, one detailed design and another technique relevant to jobs you want. If you are focusing on a specialty, include a closer view that shows its details. These are example categories, not mandatory credentials."}</p>
      <h2 id="journal-section-2">{"Photograph consistently"}</h2>
      <p>{"Use a neutral background, soft light and a stable camera. Avoid filters that alter the color or conceal the result. Capture a second angle if it explains something the first angle does not."}</p>
      <h2 id="journal-section-3">{"Add useful context"}</h2>
      <p>{"Write a short note for each example: the technique, the style, your role and whether it is a practice sample. Use client photos only with permission and remove identifying details."}</p>
      <h2 id="journal-section-4">{"Make it interview-ready"}</h2>
      <p>{"Select the examples that match the actual vacancy. Be ready to describe what you did and one thing you would improve. Browse EmviApp for roles, then share the portfolio through the employer's confirmed process."}</p>
    </JournalArticle>
  );
}
