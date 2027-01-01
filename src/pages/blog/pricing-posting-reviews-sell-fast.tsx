import React from 'react';
import { Link } from 'react-router-dom';
import JournalArticle from '@/components/blog/JournalArticle';

export default function PricingPostingReviewsSellFast() {
  return <JournalArticle articleId="pricing-posting-reviews-sell-fast">
    <div className="prose prose-lg max-w-none">
      <p>When someone is considering a salon, the first listing often determines whether they want to learn more. Clear details and honest photos can make the conversation easier for both sides.</p>
      <h2>Prepare before choosing an asking price</h2><p>Gather business records, your lease details and an inventory of what is included. Discuss your situation with a qualified professional before deciding on a price.</p>
      <h2>Show the space as it really is</h2><p>Use recent, well-lit photos of the reception, stations and other areas that are included. Avoid photographing clients or personal records without permission. Explain what is included and what is not.</p>
      <h2>Make the listing easy to understand</h2><p>Describe the location, services, space, equipment and preferred way to receive inquiries. Separate information that can be shared publicly from sensitive documents that should be discussed privately.</p>
      <h2>Build trust with accurate information</h2><p>Use genuine feedback only when you have permission and can confirm its source. Avoid overstating sales, appointment volume or buyer interest. Give prospective buyers a chance to ask questions.</p>
      <h2>Review the listing before sharing it</h2><p>Check the text and images from a buyer's point of view. When you are ready, explore the <Link to="/salons">salon marketplace</Link> on EmviApp.</p>
    </div>
  </JournalArticle>;
}
