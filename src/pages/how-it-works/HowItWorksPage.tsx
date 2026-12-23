import { useState } from 'react'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { Icon } from '../../components/ui/Icon'
import type { IconName } from '../../components/ui/Icon'
import { CtaBanner } from '../../components/common/CtaBanner'
import '../pages.css'

/* ------------------------------------------------------------------ */
/* Dữ liệu                                                             */
/* ------------------------------------------------------------------ */

interface FlowStep {
  icon: IconName
  phase: string
  title: string
  desc: string
  chips: string[]
}

const FLOW: FlowStep[] = [
  {
    icon: 'layers',
    phase: 'Bước 1 — Inventory',
    title: 'Đài đăng bán vị trí quảng cáo',
    desc: 'Đài xây dựng inventory theo đúng cấu trúc phát thanh: Chương trình → lần phát cụ thể → AdBreak → Slot. Mỗi slot có vị trí (mở đầu / giữa / kết thúc break), thời lượng và giờ phát (air_time).',
    chips: ['Lead-time ≥ 48h trước giờ phát', 'Một slot chỉ có một phiên đang chạy'],
  },
  {
    icon: 'gavel',
    phase: 'Bước 2 — Mở phiên',
    title: 'Thiết lập và mở đấu giá',
    desc: 'Đài đặt giá khởi điểm, bước giá tối thiểu và thời gian kết thúc. Phiên chuyển từ SCHEDULED sang LIVE và doanh nghiệp đã xác minh bắt đầu được trả giá.',
    chips: ['Giá khởi điểm do đài quyết', 'Có thể đặt giá giữ (reserve price)'],
  },
  {
    icon: 'zap',
    phase: 'Bước 3 — Trả giá',
    title: 'Đấu giá công khai theo thời gian thực',
    desc: 'Bid đầu tiên phải ≥ giá khởi điểm; các bid sau phải ≥ giá hiện tại + bước giá. Giá và người dẫn đầu cập nhật tức thì qua SSE. Bid hợp lệ là cam kết bất biến — không thể rút hay sửa.',
    chips: ['Idempotency-Key chống trùng lặp', 'bid_seq tăng dần có truy vết', 'Đối thủ ẩn danh dưới alias'],
  },
  {
    icon: 'creditCard',
    phase: 'Bước 4 — Chốt & thanh toán',
    title: 'Settlement tự động và tạo đơn hàng',
    desc: 'Khi hết giờ, hệ thống xác định người thắng theo bid hợp lệ cao nhất và tạo đơn hàng trong cùng transaction. Người thắng hoàn tất thanh toán; nếu bỏ lỡ, lượt mua được mời cho bidder kế tiếp.',
    chips: ['Thanh toán trong 4 giờ', 'Second-chance cho bidder kế tiếp', 'Hoa hồng chốt (snapshot) trên đơn'],
  },
  {
    icon: 'fileAudio',
    phase: 'Bước 5 — Nội dung',
    title: 'Gửi và duyệt file audio',
    desc: 'Doanh nghiệp upload file quảng cáo theo đúng thời lượng slot. Đài duyệt một cấp; nếu bị từ chối lần đầu, được phép gửi lại một lần. Toàn bộ deadline tính theo giờ phát của slot.',
    chips: ['Nộp trước air_time − 30h', 'Duyệt lần đầu trước air_time − 24h', 'Chốt duyệt trước air_time − 12h'],
  },
  {
    icon: 'monitor',
    phase: 'Bước 6 — Phát sóng',
    title: 'Lên lịch phát và ghi nhận kết quả',
    desc: 'Sau khi thanh toán và nội dung được duyệt, lịch phát được đồng bộ tới AirBid Studio tại đài. Mỗi lần phát tạo một playback attempt có truy vết; đơn hàng hoàn tất khi phát thành công.',
    chips: ['Bộ đệm vận hành 12 giờ', 'Checksum xác minh file trước phát', 'Báo cáo playback cho advertiser'],
  },
]

interface Rule {
  icon: IconName
  title: string
  desc: string
}

const RULES: Rule[] = [
  {
    icon: 'shield',
    title: 'Không tự đấu với chính mình',
    desc: 'Đài không thể đặt giá slot của chính mình; tổ chức đang dẫn đầu không thể tự nâng giá của mình. Chống shill bidding ngay từ Business Rule.',
  },
  {
    icon: 'lock',
    title: 'Bid không thể rút',
    desc: 'Bid đã được chấp nhận là cam kết bất biến, được lưu append-only. Quyết định trả giá là ràng buộc, bảo đảm nghiêm túc cho mọi bên.',
  },
  {
    icon: 'trendingUp',
    title: 'Cùng giá, ai trước thắng',
    desc: 'Bid sau phải cao hơn giá hiện tại cộng bước giá. Hai bid cùng giá không thể cùng hợp lệ — row locking quyết định thứ tự tại backend.',
  },
  {
    icon: 'help',
    title: 'Nhảy giá lớn phải xác nhận',
    desc: 'Bid vượt ngưỡng nhảy giá (cấu hình được) yêu cầu xác nhận lại rõ ràng — hệ thống không âm thầm chấp nhận mức giá bất thường.',
  },
  {
    icon: 'clock',
    title: 'Giờ server là chuẩn',
    desc: 'Mọi bid được kiểm tra now < end_time ngay trong transaction sau khi khóa dòng — kể cả khi scheduler chậm, bid quá giờ vẫn bị từ chối.',
  },
  {
    icon: 'list',
    title: 'Lịch sử không thể đụng đến',
    desc: 'Bid, playback event và thao tác nhạy cảm đều append-only kèm audit log. Sai sót được sửa bằng bản ghi bù, không xóa lịch sử.',
  },
]

const FAQS: { q: string; a: string }[] = [
  {
    q: 'Ai có thể tham gia đặt giá?',
    a: 'Tổ chức doanh nghiệp phải đăng ký tài khoản, nộp hồ sơ và được nền tảng xác minh (VERIFIED). Người đặt giá phải có vai trò bidder trong tổ chức đó. Đài sở hữu slot không được tham gia đấu giá slot của chính mình.',
  },
  {
    q: 'Đối thủ của tôi có biết tôi là ai không?',
    a: 'Không. Kênh cập nhật công khai chỉ hiển thị alias ngẫu nhiên như "Bidder-7F3A". Danh tính tổ chức, email và định danh người dùng không bao giờ xuất hiện trên dữ liệu public.',
  },
  {
    q: 'Tôi có thể rút hoặc sửa bid đã đặt không?',
    a: 'Không. Bid hợp lệ là cam kết bất biến được ghi vào lịch sử append-only. Đây là quy tắc bảo đảm phiên đấu giá nghiêm túc và giá trị giao dịch ổn định.',
  },
  {
    q: 'Nếu có người trả giá sát giờ kết thúc thì sao?',
    a: 'Cơ chế anti-sniping được kích hoạt: mọi bid hợp lệ trong 2 phút cuối sẽ kéo dài thời gian kết thúc thêm 2 phút, tối đa 5 lần gia hạn. Nhờ vậy mọi bidder đều có cơ hội phản hồi công bằng.',
  },
  {
    q: 'Thắng đấu giá rồi tôi cần làm gì tiếp?',
    a: 'Hoàn tất thanh toán trong 4 giờ sau khi phiên chốt. Sau đó nộp file audio trước giờ phát ít nhất 30 tiếng, chờ đài duyệt (trước giờ phát 24 tiếng). Nội dung được duyệt sẽ được lên lịch phát tự động.',
  },
  {
    q: 'Nếu tôi thắng nhưng không thanh toán thì sao?',
    a: 'Bạn nhận một strike (3 strike trong 90 ngày sẽ bị tạm ngưng quyền bid). Lượt mua được mời cho bidder hợp lệ đứng kế tiếp trong 2 giờ; nếu không ai nhận và còn đủ lead-time, slot sẽ được mở phiên đấu giá mới.',
  },
  {
    q: 'AirBid thu phí thế nào?',
    a: 'Nền tảng thu hoa hồng theo phần trăm giá thắng. Tỷ lệ được chốt lại (snapshot) trên từng đơn hàng tại thời điểm tạo — đơn hàng cũ không bị ảnh hưởng khi chính sách phí thay đổi.',
  },
  {
    q: 'Thanh toán có phải tiền thật không?',
    a: 'Trong bản demo portfolio, thanh toán dùng mock payment gateway — không xử lý tiền thật, không escrow, không hóa đơn điện tử. Toàn bộ luồng tài chính được mô phỏng để minh họa cấu trúc hệ thống.',
  },
]

/* ------------------------------------------------------------------ */
/* Component con                                                       */
/* ------------------------------------------------------------------ */

function FaqItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  return (
    <div className={`faq__item ${open ? 'faq__item--open' : ''}`}>
      <button type="button" onClick={onToggle} aria-expanded={open}>
        <span>{q}</span>
        <Icon name="chevronDown" size={18} className="faq__chevron" />
      </button>
      {open && <p>{a}</p>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function HowItWorksPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Cách hoạt động</span>
          <h1>
            Từ slot trống đến lần phát trên sóng — <em>một quy trình khép kín</em>
          </h1>
          <p>
            AirBid không dừng ở việc tìm ra người thắng phiên đấu giá. Hệ thống đi cùng cả hai phía
            qua thanh toán, kiểm duyệt nội dung, lập lịch phát và ghi nhận kết quả.
          </p>
        </div>
      </section>

      {/* Timeline quy trình */}
      <section className="section">
        <div className="container">
          <div className="flow">
            {FLOW.map((step) => (
              <div className="flow__step" key={step.title}>
                <div className="flow__marker">
                  <Icon name={step.icon} size={18} />
                </div>
                <div className="flow__body card">
                  <span className="flow__phase">{step.phase}</span>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                  <div className="flow__chips">
                    {step.chips.map((chip) => (
                      <span className="chip" key={chip}>
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Luật chơi */}
      <section className="section section--surface" id="rules">
        <div className="container">
          <SectionHeading
            align="center"
            eyebrow="Quy tắc đấu giá"
            title="Luật chơi minh bạch, thực thi bằng máy"
            description="Sáu nguyên tắc cốt lõi bảo đảm mọi phiên đấu giá diễn ra công bằng cho tất cả các bên — được kiểm chứng bằng test concurrency ngay từ giai đoạn đầu."
          />
          <div className="grid grid--3">
            {RULES.map((rule) => (
              <div className="rule-card card" key={rule.title}>
                <div className="rule-card__icon">
                  <Icon name={rule.icon} size={20} />
                </div>
                <h3>{rule.title}</h3>
                <p>{rule.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" id="faq">
        <div className="container container--narrow">
          <SectionHeading
            align="center"
            eyebrow="FAQ"
            title="Câu hỏi thường gặp"
            description="Những điều cần biết trước khi tham gia phiên đấu giá đầu tiên."
          />
          <div className="faq">
            {FAQS.map((faq, i) => (
              <FaqItem
                key={faq.q}
                q={faq.q}
                a={faq.a}
                open={openFaq === i}
                onToggle={() => setOpenFaq(openFaq === i ? null : i)}
              />
            ))}
          </div>
        </div>
      </section>

      <CtaBanner
        title="Đọc kỹ luật rồi? Giờ là lúc xuống tiền."
        description="Vào phòng đấu trực tiếp để cảm nhận cách phiên đấu giá thời gian thực vận hành."
      />
    </>
  )
}
