import { SectionHeading } from '../../../components/ui/SectionHeading'
import { Icon } from '../../../components/ui/Icon'
import type { IconName } from '../../../components/ui/Icon'

interface Step {
  icon: IconName
  title: string
  desc: string
  chip?: string
}

const STEPS: Step[] = [
  {
    icon: 'layers',
    title: 'Đài đăng bán slot',
    desc: 'Đài tạo vị trí quảng cáo trong break của chương trình, đặt giá khởi điểm và bước giá.',
    chip: 'Lead-time ≥ 48h trước giờ phát',
  },
  {
    icon: 'gavel',
    title: 'Đấu giá công khai',
    desc: 'Doanh nghiệp đã xác minh trả giá thời gian thực. Giá hiện tại ai cũng thấy, đối thủ ẩn danh.',
    chip: 'Anti-sniping chống bid sát giờ',
  },
  {
    icon: 'creditCard',
    title: 'Chốt & thanh toán',
    desc: 'Hệ thống tự xác định winner khi hết giờ và tạo đơn hàng ngay lập tức.',
    chip: 'Thanh toán trong 4 giờ',
  },
  {
    icon: 'fileAudio',
    title: 'Gửi & duyệt audio',
    desc: 'Doanh nghiệp upload file quảng cáo, đài duyệt nội dung theo deadline gắn với giờ phát.',
    chip: 'Duyệt trước air_time − 24h',
  },
  {
    icon: 'monitor',
    title: 'Lên sóng & báo cáo',
    desc: 'Lịch phát đồng bộ tới AirBid Studio tại đài; kết quả phát được ghi nhận và báo cáo.',
    chip: 'Playback events có truy vết',
  },
]

export function HowItWorks() {
  return (
    <section className="section section--surface">
      <div className="container">
        <SectionHeading
          align="center"
          eyebrow="Quy trình"
          title="Từ slot trống đến lần phát trên sóng"
          description="Năm bước khép kín — nền tảng không dừng ở việc tìm ra người thắng, mà đi cùng bạn đến tận khi quảng cáo phát."
        />

        <ol className="steps">
          {STEPS.map((step, i) => (
            <li className="steps__item" key={step.title}>
              <div className="steps__num">{i + 1}</div>
              <div className="steps__icon">
                <Icon name={step.icon} size={22} />
              </div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
              {step.chip && <span className="chip">{step.chip}</span>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
