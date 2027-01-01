import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return <JournalArticle articleId="dang-tin-tuyen-tho-nail-mien-phi-emviapp">
    <p>Đang làm cho khách mà điện thoại cứ reo hỏi “Tiệm còn cần thợ hông chị?” — tới lúc bắt máy, mình lại phải kể từ đầu. Một tin tuyển thợ rõ ràng giúp người đọc biết ngay công việc có hợp với họ hay không, còn chủ tiệm cũng đỡ phải trả lời cùng một câu nhiều lần.</p>
<h2>Ghi riêng từng vị trí cần tuyển</h2><p>Nếu cần hai thợ full-time và thêm một thợ chuyên pedicure, đừng gom thành một dòng “cần thợ nail gấp”. Ghi rõ từng vị trí, số lượng, dịch vụ cần làm và lịch dự kiến. BLS mô tả công việc làm nail có nhiều loại dịch vụ và giờ làm khác nhau, kể cả cuối tuần; mình nên nói đúng nhu cầu của tiệm.</p>
<h2>Mẫu tin để mình tham khảo</h2><blockquote><strong>Tiệm nail ở khu vực [thành phố, tiểu bang]</strong><p>Cần [số lượng] thợ full-time làm [dịch vụ] và [số lượng] thợ chuyên pedicure. Ca làm: [ngày và giờ]. Công việc, cách tính tiền công và dụng cụ: [ghi rõ điều kiện thực tế]. Có thể bắt đầu: [ngày]. Cách ứng tuyển: [cách liên hệ chính thức của tiệm].</p></blockquote><p>Đây là mẫu soạn tin, không phải một tiệm đang tuyển. Điền đúng thông tin; nếu chưa biết một phần, nói rõ sẽ trao đổi thêm thay vì bịa cho đầy đủ.</p>
<h2>Trước khi đăng, mình coi lại những gì?</h2><ul><li>Địa điểm và số lượng vị trí có chính xác không?</li><li>Ca làm và dịch vụ cần thợ có đủ rõ không?</li><li>Hình ảnh có phải của tiệm hoặc mình được phép dùng không?</li><li>Thông tin liên hệ có phải kênh muốn công khai không?</li><li>Điều kiện công việc đã được xác nhận chưa?</li></ul>
<h2>Đăng rồi làm gì tiếp?</h2><p>Khi có người liên hệ, hỏi về tay nghề, ngày bắt đầu và ca làm trước. Nếu chưa hợp, từ chối lịch sự; nếu đã tuyển đủ, cập nhật lại tin để người khác khỏi mất công hỏi.</p><p>Chủ tiệm có thể vào <Link to="/post-job">trang đăng việc EmviApp</Link> để chuẩn bị tin. Coi lại nội dung và điều kiện hiện trên trang trước khi xác nhận. Mình muốn người tìm việc hiểu đúng ngay từ đầu, chứ không chỉ có thêm lượt xem.</p>
  </JournalArticle>;
}
