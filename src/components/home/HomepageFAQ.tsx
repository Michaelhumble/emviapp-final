import React from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, useReducedMotion } from 'framer-motion';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const HomepageFAQ = () => {
  const language = useLanguagePreference();
  const vi = language === 'vi';
  const reduceMotion = useReducedMotion();
  const faqs = vi ? [
    {
      question: "Làm sao để tìm việc làm?",
      answer: "Chọn Tìm việc làm để xem tin tuyển dụng. Mở tin bạn quan tâm để xem chi tiết và các bước liên hệ hoặc ứng tuyển."
    },
    {
      question: "Làm sao để đăng tin tuyển thợ?",
      answer: "Chọn Tuyển thợ rồi điền thông tin công việc. Bạn cần đăng nhập hoặc tạo tài khoản trước khi đăng tin."
    },
    {
      question: "Làm sao để ước tính giá trị tiệm?",
      answer: "Mở công cụ ước tính giá trị tiệm và nhập thông tin kinh doanh của bạn. Kết quả chỉ là ước tính tham khảo, không phải thẩm định chính thức hay giá bán được bảo đảm."
    }
  ] : [
    {
      question: "How do I find a job?",
      answer: "Choose Find a Job to browse job listings. Open a listing that interests you to see its details and the available contact or application steps."
    },
    {
      question: "How do I post a job?",
      answer: "Choose Hire Talent and fill in the job details. You need to sign in or create an account before publishing your listing."
    },
    {
      question: "How can I estimate my salon's value?",
      answer: "Open the salon valuation tool and enter your business details. The result is an estimate for guidance, not a formal appraisal or a guaranteed sale price."
    }
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <section className="pearl-refined bg-card" lang={language} aria-labelledby="homepage-faq-heading">
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(faqSchema)}
        </script>
      </Helmet>
      
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-6"
        >
          <h2 id="homepage-faq-heading" className="text-3xl md:text-4xl font-bold font-playfair mb-4">
            {vi ? "Câu hỏi thường gặp" : "Frequently Asked Questions"}
          </h2>
          <p className="text-lg text-muted-foreground">
            {vi ? "Bắt đầu với EmviApp thật đơn giản." : "Simple answers to help you get started."}
          </p>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem 
                key={`${language}-${index}`} 
                value={`item-${index}`}
                className="bg-card rounded-xl border border-border px-6 shadow-sm hover:shadow-md transition-shadow duration-300"
              >
                <AccordionTrigger className="text-left font-semibold text-foreground min-h-[44px] py-5 hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-6 leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};

export default HomepageFAQ;