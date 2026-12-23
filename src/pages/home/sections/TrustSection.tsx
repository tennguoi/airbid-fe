import { SectionHeading } from '../../../components/ui/SectionHeading'
import { Icon } from '../../../components/ui/Icon'
import type { IconName } from '../../../components/ui/Icon'

interface TrustItem {
  icon: IconName
  title: string
  desc: string
}

const ITEMS: TrustItem[] = [
  {
    icon: 'eye',
    title: 'Minh bạch tuyệt đối',
    desc: 'Mỗi bid được ghi vĩnh viễn (append-only) kèm số thứ tự phiên. Không ai — kể cả nền tảng — sửa hoặc xóa được lịch sử.',
  },
  {
    icon: 'lock',
    title: 'Ẩn danh đối thủ',
    desc: 'Bạn chỉ thấy đối thủ dưới alias như “Bidder-7F3A”. Danh tính tổ chức không bao giờ xuất hiện trên kênh công khai.',
  },
  {
    icon: 'refresh',
    title: 'Chống bid sát giờ',
    desc: 'Bid trong 2 phút cuối tự động gia hạn phiên thêm 2 phút, tối đa 5 lần — cơ hội công bằng cho mọi bidder.',
  },
  {
    icon: 'userCheck',
    title: 'Tổ chức được xác minh',
    desc: 'Chỉ doanh nghiệp đã qua xác minh pháp nhân mới được tham gia trả giá. Đài không thể đấu slot của chính mình.',
  },
]

export function TrustSection() {
  return (
    <section className="section section--dark">
      <div className="container">
        <SectionHeading
          align="center"
          eyebrow="Niềm tin & công bằng"
          title="Luật chơi được code bảo vệ"
          description="Mọi quy tắc đấu giá đều được thực thi ở backend trong một transaction — không phụ thuộc thiện chí, không thể gian lận phía client."
        />

        <div className="grid grid--4">
          {ITEMS.map((item) => (
            <div className="trust-card" key={item.title}>
              <div className="trust-card__icon">
                <Icon name={item.icon} size={22} />
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
