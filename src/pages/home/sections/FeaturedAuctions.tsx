import { AuctionCard } from '../../../components/auction/AuctionCard'
import { ButtonLink } from '../../../components/ui/Button'
import { SectionHeading } from '../../../components/ui/SectionHeading'
import { auctions } from '../../../data/auctions'

export function FeaturedAuctions() {
  const featured = auctions.filter((a) => a.status === 'LIVE').slice(0, 3)

  return (
    <section className="section">
      <div className="container">
        <SectionHeading
          eyebrow="Marketplace"
          title="Các phiên đang diễn ra"
          description="Giá hiện tại cập nhật thời gian thực, người dẫn đầu ẩn danh dưới alias. Vào phòng đấu để theo dõi hoặc tham gia trả giá."
        />

        <div className="grid grid--3">
          {featured.map((auction) => (
            <AuctionCard key={auction.id} auction={auction} />
          ))}
        </div>

        <div className="featured__more">
          <ButtonLink to="/auctions" variant="outline" iconEnd="arrowRight">
            Xem tất cả phiên đấu giá
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
