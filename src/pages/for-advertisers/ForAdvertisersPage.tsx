import { SectionHeading } from '../../components/ui/SectionHeading'
import { Icon } from '../../components/ui/Icon'
import type { IconName } from '../../components/ui/Icon'
import { ButtonLink } from '../../components/ui/Button'
import { CtaBanner } from '../../components/common/CtaBanner'
import '../pages.css'

interface Benefit {
  icon: IconName
  title: string
  desc: string
}

const BENEFITS: Benefit[] = [
  {
    icon: 'mapPin',
    title: 'Slot đúng đối tượng',
    desc: 'Lọc phiên đấu giá theo đài, thành phố, khung giờ, thời lượng và lượng thính giả ước tính để tìm đúng tệp khán giả.',
  },
  {
    icon: 'eye',
    title: 'Giá minh bạch',
    desc: 'Thấy giá hiện tại và toàn bộ lịch sử bid của phiên. Không giá niêm yết mập mờ, không thương lượng ngầm.',
  },
  {
    icon: 'lock',
    title: 'Ẩn danh tuyệt đối',
    desc: 'Đối thủ chỉ thấy bạn dưới alias ngẫu nhiên. Chiến lược trả giá của doanh nghiệp không bị lộ.',
  },
  {
    icon: 'zap',
    title: 'Trả giá thời gian thực',
    desc: 'Cập nhật giá tức thì qua kênh push. Anti-sniping bảo đảm bid sát giờ không cướp phiên của bạn một cách bất công.',
  },
  {
    icon: 'creditCard',
    title: 'Deadline rõ ràng',
    desc: 'Thanh toán 4 giờ sau khi thắng; mọi mốc nội dung tính theo giờ phát. Không phát sinh phí ẩn.',
  },
  {
    icon: 'trendingUp',
    title: 'Báo cáo kết quả',
    desc: 'Theo dõi trạng thái đơn hàng, lịch phát và bằng chứng playback sau khi quảng cáo lên sóng.',
  },
]

const JOURNEY = [
  {
    title: 'Đăng ký & xác minh tổ chức',
    desc: 'Tạo tài khoản, nộp hồ sơ pháp nhân và chờ nền tảng xác minh. Chỉ tổ chức VERIFIED mới được tham gia trả giá.',
  },
  {
    title: 'Duyệt marketplace',
    desc: 'Tìm slot phù hợp ngân sách và mục tiêu tiếp cận theo đài, khung giờ, thời lượng và giá hiện tại.',
  },
  {
    title: 'Trả giá trong phiên',
    desc: 'Theo dõi realtime, đặt bid theo bước giá. Bid hợp lệ là cam kết — hãy chiến thuật chứ không bốc đồng.',
  },
  {
    title: 'Thắng & lên sóng',
    desc: 'Thanh toán, nộp file audio, qua kiểm duyệt và xem quảng cáo của bạn phát đúng giờ hẹn.',
  },
]

export function ForAdvertisersPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Cho doanh nghiệp quảng cáo</span>
          <h1>
            Mua thời lượng radio như mua tài sản <em>có thanh khoản</em>
          </h1>
          <p>
            Không cần mối quan hệ, không cần đàm phán hợp đồng cho từng lần phát. Tham gia phiên đấu
            giá công khai, trả đúng giá trị thị trường và nhận đúng khung giờ bạn cần.
          </p>
          <div className="page-hero__cta">
            <ButtonLink to="/auctions" size="lg" iconEnd="arrowRight">
              Xem phiên đang mở
            </ButtonLink>
            <ButtonLink to="/how-it-works" variant="outline" size="lg">
              Tìm hiểu quy trình
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Lợi ích"
            title="Vì sao doanh nghiệp chọn đấu giá?"
            description="Đấu giá công khai thay cho giá niêm yết một chiều — bạn quyết định giá trị của khung giờ với thông tin đầy đủ."
          />
          <div className="grid grid--3">
            {BENEFITS.map((b) => (
              <div className="benefit card" key={b.title}>
                <div className="benefit__icon">
                  <Icon name={b.icon} size={21} />
                </div>
                <h3>{b.title}</h3>
                <p>{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--surface">
        <div className="container">
          <SectionHeading
            align="center"
            eyebrow="Hành trình của bạn"
            title="Bốn bước đến lần phát đầu tiên"
          />
          <ol className="journey">
            {JOURNEY.map((step, i) => (
              <li className="journey__step card" key={step.title}>
                <div className="journey__num mono">{String(i + 1).padStart(2, '0')}</div>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="callout">
            <div className="callout__icon">
              <Icon name="shield" size={22} />
            </div>
            <div>
              <h3>Không thắng cũng không mất gì</h3>
              <p>
                Bid thất bại không phát sinh phí. Nếu người thắng từ bỏ lượt mua, bạn — với tư cách
                bidder hợp lệ kế tiếp — có thể nhận second-chance offer và mua slot với mức giá bid
                của chính mình trong 2 giờ.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CtaBanner
        title="Chiếc khung giờ phù hợp đang chờ bạn trả giá"
        description="Duyệt các phiên đang mở và tham gia phiên đầu tiên ngay hôm nay."
      />
    </>
  )
}
