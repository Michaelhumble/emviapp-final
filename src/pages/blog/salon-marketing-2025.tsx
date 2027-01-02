import React from 'react';
import JournalArticle from '@/components/blog/JournalArticle';

export default function Article() {
  return (
    <JournalArticle articleId="salon-marketing-2025">
      <p>{"Marketing works best when it removes uncertainty. A new guest should know what you offer, where to find you and how to ask for an appointment without scrolling through unrelated content."}</p>
      <h2 id="journal-section-1">{"Audit your business information"}</h2>
      <p>{"Open your website and business profile as a customer. Check the service names, address, opening hours, contact method and photos. Google's Business Profile instructions explain how owners can manage those details."}</p>
      <h2 id="journal-section-2">{"Make each post answer one question"}</h2>
      <p>{"Show a real example of a service, explain what it includes, or describe how a visit is arranged. If a post is about hiring, label it as such and explain the role rather than mixing it with a consumer promotion."}</p>
      <h2 id="journal-section-3">{"Use a simple content rotation"}</h2>
      <p>{"Try a current work photo with permission, a practical answer to a customer question and a staff introduction if the person agrees. Avoid invented before-and-after claims and use clear language rather than pressure."}</p>
      <h2 id="journal-section-4">{"Track the customer journey"}</h2>
      <p>{"Ask where inquiries came from when appropriate. Record messages, appointments and hires separately. Review after a month and invest time in the channels that produce useful conversations. EmviApp is an additional place to communicate real hiring needs."}</p>
    </JournalArticle>
  );
}
