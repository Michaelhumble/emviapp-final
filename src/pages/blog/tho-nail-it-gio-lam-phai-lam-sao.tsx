import JournalArticle from '@/components/blog/JournalArticle';
import { Link } from 'react-router-dom';

export default function EditorialGuide() {
  return (
    <JournalArticle articleId="tho-nail-it-gio-lam-phai-lam-sao">
      <p>{"Mới đầu tuần mà chủ tiệm nói hôm nay ít khách, em cứ ở nhà. Qua ngày mai lại không biết có được gọi vô làm hay không. Với người có gia đình và nhiều việc phải lo, cái khó không chỉ là lịch ít giờ mà còn là không biết kế hoạch tuần tới ra sao."}</p>
      <p>{"Báo cáo nghề nghiệp của Cục Thống kê Lao động Hoa Kỳ cho biết nghề nail có cả công việc toàn thời gian lẫn bán thời gian, giờ làm có thể thay đổi và thường có ca tối hoặc cuối tuần. Vì vậy, khi tìm tiệm khác, mình nên hỏi kỹ cách sắp xếp lịch chứ đừng chỉ nhìn hai chữ full-time."}</p>
      <h2>{"Trước khi tìm chỗ mới, hiểu rõ mình muốn gì"}</h2>
      <p>{"Ghi ra những ngày mình có thể làm, những ngày phải lo cho gia đình, quãng đường có thể đi và tay nghề mình tự tin nhất. Có người thích làm bột, có người chuyên pedicure, có người muốn học thêm design. Không phải tiệm nào cũng cần cùng một kiểu thợ."}</p>
      <p>{"Xem lại lịch mấy tuần gần đây. Chuyện ít giờ diễn ra thường xuyên hay chỉ mới một vài ngày? Tiệm có nói trước thời gian hay thường đợi sát giờ rồi mới nhắn? Mình cần hiểu đúng vấn đề để hỏi đúng câu."}</p>
      <h2>{"Nói chuyện rõ ràng với chủ tiệm"}</h2>
      <p>{"Nếu còn muốn làm ở tiệm hiện tại, mình có thể hỏi nhẹ nhàng: \"Chị ơi, em muốn sắp xếp lịch tuần tới cho ổn định. Mình có thể cho em biết những ngày nào dự kiến cần em làm không?\""}</p>
      <p>{"Nói về lịch mà mình cần, đừng vội quy chụp vì sao tiệm vắng. Nếu hai bên chưa thống nhất được thì mình có thêm thông tin để tìm chỗ phù hợp hơn."}</p>
      <h2>{"Khi gọi hỏi việc, đừng bỏ qua những câu này"}</h2>
      <ul>
        <li>{"Tiệm đang cần thợ làm dịch vụ nào?"}</li>
        <li>{"Cần mấy ngày trong tuần và những ca nào?"}</li>
        <li>{"Lịch cố định hay thay đổi theo lượng khách?"}</li>
        <li>{"Khi tiệm vắng, cách sắp xếp công việc ra sao?"}</li>
        <li>{"Có thể trao đổi rõ điều kiện làm việc trước khi nhận lời không?"}</li>
      </ul>
      <p>{"Nếu tiệm nói chưa biết, ghi lại là chưa xác nhận. Đừng tự suy ra rằng tiệm đông chỉ vì hình chụp đẹp. Đừng gửi giấy tờ riêng tư tới một người lạ chỉ mới nhắn tin."}</p>
      <h2>{"Chuẩn bị hình tay nghề và thông tin ngắn gọn"}</h2>
      <p>{"Chọn vài bộ nail mình thực sự làm, đã được phép dùng hình. Ghi những dịch vụ mình tự tin, khu vực muốn làm và thời gian mình có thể đi làm. Nếu chưa làm được một kỹ thuật, cứ nói thật. Một chỗ làm phù hợp cần biết đúng khả năng của mình."}</p>
      <p>{"Anh chị có thể "}<Link to="/jobs">{"xem việc làm trên EmviApp"}</Link>{" và đọc thêm "}<Link to="/blog/tim-viec-nail-california-bi-quyet-nguoi-viet">{"cách chọn tiệm nail phù hợp ở California"}</Link>{". Khi tìm được một tin phù hợp, xác nhận tiệm còn tuyển và hỏi cho rõ lịch làm trước khi đi xa. Mình không cần hứa nhận việc ngay chỉ vì muốn có thêm giờ."}</p>
    </JournalArticle>
  );
}
