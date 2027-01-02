import React from 'react';
import JournalArticle from '@/components/blog/JournalArticle';

export default function Article() {
  return (
    <JournalArticle articleId="ung-dung-tot-nhat-cho-nguoi-viet-tim-viec-nail">
      <p>{"Mình không cần chọn một ứng dụng chỉ vì họ tự nói là tốt nhất. Nơi tìm việc có ích là nơi giúp mình coi được thông tin rõ ràng, liên hệ đúng người và tự quyết định."}</p>
      <h2 id="journal-section-1">{"Tin có đủ thông tin không?"}</h2>
      <p>{"Tìm thành phố, vị trí, dịch vụ cần làm và giờ giấc. Nếu phần nào chưa ghi thì hỏi trực tiếp. Xem tin có còn mở hay không trước khi chạy tới tiệm."}</p>
      <h2 id="journal-section-2">{"Có xác nhận được người đăng không?"}</h2>
      <p>{"Đối chiếu tên tiệm với thông tin công khai của doanh nghiệp. FTC nhắc người tìm việc cẩn thận với tin giả nhằm lấy tiền hay dữ liệu cá nhân. Đừng gửi giấy tờ nhạy cảm cho người mình chưa xác minh."}</p>
      <h2 id="journal-section-3">{"Dễ dùng và dễ hiểu không?"}</h2>
      <p>{"Thử tìm bằng tiếng Việt hoặc tiếng Anh, xem trên điện thoại có đọc được hết nội dung không, và để ý xem cách liên hệ có rõ ràng không."}</p>
      <h2 id="journal-section-4">{"Có giúp mình theo dõi được không?"}</h2>
      <p>{"Ghi lại những nơi đã hỏi và lời hẹn. Mình có thể dùng nhiều kênh chứ không cần phụ thuộc một chỗ. EmviApp là một lựa chọn để xem tin ngành làm đẹp, không phải bảng xếp hạng hay lời bảo đảm tìm được việc."}</p>
    </JournalArticle>
  );
}
