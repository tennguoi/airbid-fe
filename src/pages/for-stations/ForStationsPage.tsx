import { SectionHeading } from '../../components/ui/SectionHeading'
import { Icon } from '../../components/ui/Icon'
import type { IconName } from '../../components/ui/Icon'
import { ButtonLink } from '../../components/ui/Button'
import { CtaBanner } from '../../components/common/CtaBanner'
import '../pages.css'

const BENEFITS: { icon: IconName; title: string; desc: string }[] = [
  {
    icon: 'layers',
    title: 'Inventory có cấu trúc',
    desc: 'Quản lý đúng mô hình phát thanh: Chương trình → lần phát → AdBreak → Slot, với vị trí và thời lượng chính xác từng giây.',
  },
  {
    icon: 'gavel',
    title: 'Định giá bởi thị trường',
    desc: 'Bạn đặt giá khởi điểm và bước giá; nhu cầu thực của doanh nghiệp quyết định giá cuối — thường cao hơn giá niêm yết cố định.',
  },
  {
    icon: 'fileAudio',
    title: 'Kiểm duyệt một cấp',
    desc: 'Duyệt hoặc từ chối file audio kèm lý do rõ ràng. Được phép yêu cầu gửi lại một lần trước hạn chốt.',
  },
  {
    icon: 'trendingUp',
    title: 'Doanh thu minh bạch',
    desc: 'Hoa hồng nền tảng được chốt (snapshot) trên từng đơn hàng. Theo dõi payout và tỷ lệ lấp đầy inventory theo thời gian.',
  },
]

const CONTROLS = [
  'Chọn slot nào được đưa lên đấu giá và khi nào',
  'Đặt giá khởi điểm, bước giá, giá giữ (reserve) và thời gian kết thúc phiên',
  'Hủy phiên theo chính sách khi chưa có bid',
  'Xem lịch sử đầy đủ của từng phiên kèm audit log',
]

function InventoryTree() {
  return (
    <div className="tree card" aria-label="Mô hình inventory của AirBid">
      <div className="tree__root">
        <Icon name="radio" size={18} />
        <div>
          <b>Radio HCMC</b>
          <span>Đài phát thanh</span>
        </div>
      </div>

      <div className="tree__branch">
        <div className="tree__node">
          <b>Program</b> — Morning Radio
        </div>
        <div className="tree__branch">
          <div className="tree__node">
            <b>ProgramOccurrence</b> — CN 20/12/2026
          </div>
          <div className="tree__branch">
            <div className="tree__node">
              <b>AdBreak</b> — 07:15 · tối đa 90s
            </div>
            <div className="tree__leaves">
              <div className="tree__leaf tree__leaf--first">
                <span>Slot #1</span> FIRST · 30s
              </div>
              <div className="tree__leaf">
                <span>Slot #2</span> MIDDLE · 30s
              </div>
              <div className="tree__leaf">
                <span>Slot #3</span> LAST · 30s
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function ForStationsPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Cho đài phát thanh</span>
          <h1>
            Biến từng khoảng trống trong break thành <em>doanh thu</em>
          </h1>
          <p>
            Đưa các vị trí quảng cáo chưa bán lên phiên đấu giá công khai. Nền tảng lo tìm khách,
            thanh toán và kiểm duyệt — đài chỉ quyết định giá khởi điểm và duyệt nội dung.
          </p>
          <div className="page-hero__cta">
            <ButtonLink to="/auctions" size="lg" iconEnd="arrowRight">
              Xem sàn đang hoạt động
            </ButtonLink>
            <ButtonLink to="/how-it-works" variant="outline" size="lg">
              Quy trình chi tiết
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Inventory model */}
      <section className="section">
        <div className="container split">
          <div className="split__copy">
            <span className="eyebrow">Mô hình inventory</span>
            <h2>Đấu giá đúng vị trí, đúng giây phát</h2>
            <p>
              Một slot quảng cáo không phải một khái niệm mơ hồ — đó là vị trí cụ thể bên trong một
              AdBreak của một lần phát chương trình, với thời lượng và giờ phát (air_time) được lưu
              chính xác.
            </p>
            <p>
              Vị trí <b>FIRST</b>, <b>MIDDLE</b> hay <b>LAST</b> trong break ảnh hưởng giá trị
              thương mại và được lưu làm metadata để doanh nghiệp so sánh khi đấu giá.
            </p>
            <ul className="check-list">
              <li>
                <Icon name="check" size={16} /> Một slot chỉ có tối đa một phiên đấu giá đang chạy
              </li>
              <li>
                <Icon name="check" size={16} /> Deadline thanh toán & nội dung tính từ air_time
              </li>
              <li>
                <Icon name="check" size={16} /> Chống bán trùng ngay ở tầng database
              </li>
            </ul>
          </div>
          <InventoryTree />
        </div>
      </section>

      <section className="section section--surface">
        <div className="container">
          <SectionHeading
            eyebrow="Lợi ích"
            title="Đài giữ vai trò chủ đạo"
            description="Nền tảng phục vụ quy trình — đài vẫn toàn quyền quyết định với inventory của mình."
          />
          <div className="grid grid--4">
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

      <section className="section">
        <div className="container split">
          <div className="split__copy">
            <span className="eyebrow">Quyền kiểm soát</span>
            <h2>Bạn quyết định, nền tảng thực thi</h2>
            <p>
              AirBid không tự bán inventory của bạn. Mỗi phiên đấu giá được tạo theo cấu hình bạn
              thiết lập và mọi thao tác nhạy cảm đều được ghi audit log.
            </p>
            <ul className="check-list">
              {CONTROLS.map((item) => (
                <li key={item}>
                  <Icon name="check" size={16} /> {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="control-visual card">
            <div className="control-visual__row">
              <Icon name="gavel" size={18} />
              <div>
                <b>Phiên đấu giá</b>
                <span>Khởi điểm 500.000₫ · bước 50.000₫ · kết thúc 10:00</span>
              </div>
              <span className="badge badge--live">LIVE</span>
            </div>
            <div className="control-visual__row">
              <Icon name="fileAudio" size={18} />
              <div>
                <b>Kiểm duyệt nội dung</b>
                <span>3 file đang chờ duyệt · hạn trước 24h so với giờ phát</span>
              </div>
              <span className="badge badge--amber">2 cần xử lý</span>
            </div>
            <div className="control-visual__row">
              <Icon name="monitor" size={18} />
              <div>
                <b>Lịch phát & AirBid Studio</b>
                <span>Đồng bộ revision mới · checksum xác minh trước phát</span>
              </div>
              <span className="badge badge--settled">Đã đồng bộ</span>
            </div>
            <div className="control-visual__row">
              <Icon name="trendingUp" size={18} />
              <div>
                <b>Doanh thu tháng</b>
                <span>12 slot đã bán · tỷ lệ lấp đầy 86%</span>
              </div>
              <span className="badge badge--scheduled">Báo cáo</span>
            </div>
          </div>
        </div>
      </section>

      <CtaBanner
        title="Đưa slot đầu tiên của đài bạn lên sàn"
        description="Tham dự demo để xem toàn bộ luồng: đăng slot → đấu giá → thanh toán → phát sóng."
      />
    </>
  )
}
