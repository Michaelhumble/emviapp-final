
import React, { useState, useEffect } from "react";
import { getLanguagePreference, addLanguageChangeListener } from "@/utils/languagePreference";

const FounderMessage = () => {
  const [language, setLanguage] = useState<"en" | "vi">(getLanguagePreference());

  useEffect(() => {
    const removeListener = addLanguageChangeListener((newLanguage) => {
      setLanguage(newLanguage);
    });
    
    return removeListener;
  }, []);

  const content = {
    en: {
      badge: "Message from Our Founder",
      title: "A Message from Our Founder",
      subtitle: "Why we built EmviApp for YOU",
      quote: "Every beauty professional deserves to be seen, heard, and celebrated.",
      message: `To everyone who believes beauty changes lives:

We see your hard work, your late nights, and the silent sacrifices no one else understands.

We know the dreams you carry and the pressure you feel—to make people look and feel their best, to build a better future for your family.

EmviApp exists because you deserve more: more recognition, more respect, more real opportunity.

This is your community—a place to be seen, supported, and celebrated.

Thank you for making life more beautiful. Together, we're changing the beauty industry—starting with love and sincerity.`,
      signature: "With love and respect,",
      cta: "🌟 Join Our Community"
    },
    vi: {
      badge: "Thông Điệp Từ Người Sáng Lập",
      title: "Thông Điệp Từ Người Sáng Lập",
      subtitle: "Tại sao chúng tôi xây dựng EmviApp cho BẠN",
      quote: "Mỗi chuyên gia làm đẹp đều xứng đáng được nhìn thấy, lắng nghe và tôn vinh.",
      message: `Gửi đến những người làm đẹp bằng cả trái tim:

EmviApp hiểu nỗi vất vả, nỗi lo, và cả những ước mơ thầm lặng của bạn.

Chúng tôi biết cảm giác mệt mỏi, những hy sinh vì gia đình, vì khách hàng, vì một ngày mai tốt đẹp hơn.

EmviApp ra đời để bạn không còn phải tự mình cố gắng—ở đây, bạn được lắng nghe, tôn trọng và nâng đỡ.

Cộng đồng này là chỗ dựa, là nơi bạn thực sự thuộc về.

Cảm ơn bạn đã làm đẹp cho cuộc sống này.
Chúng ta cùng nhau thay đổi ngành làm đẹp, bắt đầu từ sự yêu thương và chân thành.`,
      signature: "Với tình yêu và sự tôn trọng,",
      cta: "🌟 Tham Gia Cộng Đồng"
    }
  };

  const currentContent = content[language];

  const excerpt = language === "vi"
    ? "EmviApp ra đời để bạn không còn phải tự mình cố gắng—ở đây, bạn được lắng nghe, tôn trọng và nâng đỡ."
    : "EmviApp exists because you deserve more: more recognition, more respect, more real opportunity.";

  return (
    <section className="pearl-refined" lang={language}>
      <div className="container mx-auto max-w-4xl px-4">
        <h2>{currentContent.title}</h2>
        <p className="mt-4 text-ink-secondary">{excerpt}</p>
        <details key={language} className="mt-4">
          <summary className="inline-flex min-h-[44px] cursor-pointer items-center font-inter font-semibold text-primary rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2">
            {language === "vi" ? "Đọc thêm" : "Read More"}
          </summary>
          <div className="pearl-card mt-4 p-6 sm:p-8">
            <p className="font-medium text-foreground">{currentContent.subtitle}</p>
            <blockquote className="my-5 font-playfair text-lg text-foreground">“{currentContent.quote}”</blockquote>
            <div className="space-y-4 text-ink-secondary">
              {currentContent.message.split('\n\n').map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
            <p className="mt-6 text-ink-secondary">{currentContent.signature}</p>
            <p className="mt-2 font-semibold text-foreground">{language === "vi" ? "Người Sáng Lập EmviApp" : "EmviApp Founder"}</p>
          </div>
        </details>
      </div>
    </section>
  );
};

export default FounderMessage;
