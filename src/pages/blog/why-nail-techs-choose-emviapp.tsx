import React from 'react';
import { Link } from 'react-router-dom';
import JournalArticle from '@/components/blog/JournalArticle';

export default function WhyNailTechsChooseEmviApp() {
  return <JournalArticle articleId="why-nail-techs-choose-emviapp">
    <div className="prose prose-lg max-w-none">
      <p>Looking for a new salon can feel like a second job. A good search starts with knowing what matters to you, then finding openings that are worth a conversation. Here are seven ways to make the process more manageable.</p>
      <h2>Start with the work you enjoy</h2><p>Write down the services you do confidently: manicure, pedicure, gel, acrylic or nail art. Look for positions where those skills are useful, and note the ones you would like to develop.</p>
      <h2>Choose your location before you search</h2><p>Decide how far you are comfortable commuting. A promising opening may not be the right fit if getting there every day is difficult.</p>
      <h2>Compare the details, not just the title</h2><p>Read the schedule, role requirements and compensation arrangement. If an important detail is missing, ask the salon directly rather than assuming.</p>
      <h2>Prepare a small, thoughtful portfolio</h2><p>Choose a handful of original photos that show your technique and range. Use images you have permission to share and be ready to explain the work you did.</p>
      <h2>Ask questions that help you decide</h2><p>Find out how appointments are assigned, what supplies are provided, whether training is available and what the owner expects on a busy day.</p>
      <h2>Keep track of your conversations</h2><p>Make a simple list of the salons you contacted, your next steps and any questions you still have. That is easier than trying to remember every conversation.</p>
      <h2>Take your next step on EmviApp</h2><p>Explore the <Link to="/jobs">job listings</Link> and compare openings that match your skills. Contact the employer to confirm that a role is still available and ask about how to apply.</p>
      <div className="rounded-xl border border-border p-5 mt-6" lang="vi"><h3>Dành cho anh chị em làm nail</h3><p>Khi tìm tiệm mới, mình nên xem kỹ công việc, giờ giấc và đường đi. Nếu chưa rõ phần nào, cứ hỏi chủ tiệm cho chắc. Mình có thể bắt đầu bằng cách xem việc làm trên EmviApp.</p></div>
    </div>
  </JournalArticle>;
}
