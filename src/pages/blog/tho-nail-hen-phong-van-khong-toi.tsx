import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="tho-nail-hen-phong-van-khong-toi">
      <p>{"Đã nhắn hẹn thợ tới tiệm gặp lúc chiều, chủ tiệm chừa thời gian để nói chuyện. Tới giờ vẫn không thấy ai. Cảm giác mất công và sốt ruột là chuyện dễ hiểu, nhất là khi tiệm đang cần người làm cuối tuần."}</p>
      <p>{"Nhưng mình chưa biết lý do thợ không tới. Có thể họ bận, đổi kế hoạch, thấy đường xa hoặc nhận ra lịch làm không phù hợp. Cách tuyển tốt không phải là nhắn cho tới khi họ trả lời, mà là giảm những chuyện không rõ ràng trước khi hẹn gặp."}</p>
      <h2>{"Tin cần thợ phải nói đúng điều người ta cần biết"}</h2>
      <p>{"Viết tên công việc, thành phố, tay nghề và những ngày tiệm thực sự cần. Nếu cần thợ biết làm pedicure thì nói rõ. Nếu cần người phụ cuối tuần, đừng để thợ nghĩ tiệm tuyển nguyên tuần. Nếu cần trao đổi thêm về lịch, cứ nói là sẽ bàn với nhau."}</p>
      <p>{"Cục Thống kê Lao động Hoa Kỳ ghi nhận giờ làm nghề nail có thể thay đổi, gồm ca tối và cuối tuần. Khi hai bên hiểu rõ lịch ngay từ đầu, mình đỡ mất thời gian hẹn gặp những người không phù hợp."}</p>
      <h2>{"Hẹn gặp như một cuộc trao đổi hai chiều"}</h2>
      <p>{"Đưa vài khung giờ thực sự thuận tiện, hỏi thợ chọn giờ nào. Cho họ biết khu vực tiệm và cách hỏi thêm về đường đi nếu cần. Nếu họ chưa chắc chắn, đừng ghi hẹn là đã xác nhận."}</p>
      <p>{"Ví dụ: \"Chị đang cần thợ làm pedicure cuối tuần. Nếu em thấy lịch đó hợp, mình có thể hẹn ghé tiệm nói chuyện. Em thích giờ nào để chị xem lịch nha?\""}</p>
      <p>{"Hãy để người ta có quyền từ chối hoặc chọn giờ khác. Đừng bắt họ cung cấp giấy tờ riêng khi chỉ mới hỏi về công việc."}</p>
      <h2>{"Khi thợ không tới"}</h2>
      <p>{"Nếu người đó đã đồng ý nhận tin về buổi hẹn, mình có thể nhắn một lần thật nhẹ: \"Chị không thấy em ghé giờ hẹn hôm nay. Nếu em còn quan tâm tới công việc thì cho chị biết giờ khác phù hợp nha.\" Nếu họ từ chối hoặc không muốn nhận tin nữa thì dừng."}</p>
      <p>{"Đừng đăng tên, số điện thoại hoặc hình ảnh của người ứng tuyển lên mạng để phàn nàn. Có thể việc không thành nhưng cách mình đối xử vẫn để lại ấn tượng tốt về tiệm."}</p>
      <h2>{"Nhìn lại từng bước tuyển người"}</h2>
      <p>{"Ghi số người hỏi, số người thực sự hợp lịch, số hẹn đã xác nhận, số người tới và số người nhận việc. Chỉ cần số tổng. Nếu nhiều người hỏi rồi đều không hẹn, xem lại nội dung tin tuyển. Nếu hẹn xong nhưng ít người tới, xem lại cách xác nhận ngày giờ và đường đi."}</p>
      <p>{"Khi cần tuyển thật, anh chị có thể "}<Link to="/post-job">{"đăng tin trên EmviApp"}</Link>{" và đọc thêm "}<Link to="/blog/bi-quyet-tuyen-tho-nail-nhanh-cho-chu-tiem-nguoi-viet">{"cách chuẩn bị tin cần thợ gấp mà không tuyển vội"}</Link>{". Tuyển được người hợp với tiệm quan trọng hơn việc có thật nhiều người tới hỏi."}</p>
    </JournalArticle>
  );
}
