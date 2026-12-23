import { ButtonLink } from '../../../components/ui/Button'
import { Icon } from '../../../components/ui/Icon'
import { SectionHeading } from '../../../components/ui/SectionHeading'

const ADVERTISER_POINTS = [
  'Tìm slot theo đài, thành phố, khung giờ, thời lượng và lượng thính giả',
  'Trả giá thời gian thực với lịch sử bid minh bạch, có truy vết',
  'Ẩn danh tuyệt đối trước đối thủ — chỉ hiển thị alias',
  'Báo cáo kết quả phát sau khi quảng cáo lên sóng',
]

const STATION_POINTS = [
  'Thương mại hóa inventory còn trống trong từng AdBreak',
  'Chủ động đặt giá khởi điểm, bước giá và thời gian đấu giá',
  'Kiểm duyệt nội dung một cấp trước khi lên sóng',
  'Theo dõi doanh thu, hoa hồng và tỷ lệ lấp đầy inventory',
]

export function AudienceSplit() {
  return (
    <section className="section">
      <div className="container">
        <SectionHeading
          align="center"
          eyebrow="Hai phía của sàn"
          title="Một marketplace, hai lợi ích"
          description="AirBid là trung gian giữa bên cung (đài phát thanh) và bên cầu (doanh nghiệp quảng cáo), giữ cho phiên đấu giá công bằng và giao dịch được bảo đảm."
        />

        <div className="value">
          <div className="value__panel">
            <div className="value__icon">
              <Icon name="trendingUp" size={22} />
            </div>
            <h3>Cho doanh nghiệp quảng cáo</h3>
            <p>
              Mua thời lượng radio như mua tài sản có thanh khoản — trả đúng giá trị thị trường cho
              đúng khung giờ.
            </p>
            <ul>
              {ADVERTISER_POINTS.map((point) => (
                <li key={point}>
                  <Icon name="check" size={16} /> {point}
                </li>
              ))}
            </ul>
            <ButtonLink to="/for-advertisers" variant="outline">
              Xem chi tiết
            </ButtonLink>
          </div>

          <div className="value__panel value__panel--dark">
            <div className="value__icon">
              <Icon name="radio" size={22} />
            </div>
            <h3>Cho đài phát thanh</h3>
            <p>
              Biến từng khoảng trống trong break thành doanh thu, để thị trường định giá inventory
              của bạn.
            </p>
            <ul>
              {STATION_POINTS.map((point) => (
                <li key={point}>
                  <Icon name="check" size={16} /> {point}
                </li>
              ))}
            </ul>
            <ButtonLink to="/for-stations" variant="ghost-light">
              Xem chi tiết
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}
