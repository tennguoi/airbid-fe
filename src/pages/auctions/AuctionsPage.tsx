import { useMemo, useState } from 'react'
import { AuctionCard } from '../../components/auction/AuctionCard'
import { auctions } from '../../data/auctions'
import '../pages.css'

const FILTERS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'LIVE', label: 'Đang đấu giá' },
  { key: 'SCHEDULED', label: 'Sắp mở' },
  { key: 'SETTLED', label: 'Đã chốt' },
] as const

type FilterKey = (typeof FILTERS)[number]['key']

type SortKey = 'ending' | 'price'

export function AuctionsPage() {
  const [filter, setFilter] = useState<FilterKey>('all')
  const [sort, setSort] = useState<SortKey>('ending')

  const visible = useMemo(() => {
    const list = auctions.filter((a) => (filter === 'all' ? true : a.status === filter))
    return [...list].sort((a, b) =>
      sort === 'ending'
        ? new Date(a.endsAt).getTime() - new Date(b.endsAt).getTime()
        : b.currentPrice - a.currentPrice,
    )
  }, [filter, sort])

  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <span className="eyebrow">Marketplace</span>
          <h1>
            Phiên đấu giá <em>thời lượng quảng cáo</em>
          </h1>
          <p>
            Chọn khung giờ bạn cần, theo dõi giá hiện tại và tham gia trả giá. Toàn bộ dữ liệu trên
            trang là dữ liệu mô phỏng cho bản demo portfolio.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="toolbar">
            <div className="toolbar__filters" role="group" aria-label="Lọc phiên đấu giá">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  className={`toolbar__filter ${filter === f.key ? 'toolbar__filter--active' : ''}`}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <label className="toolbar__sort">
              Sắp xếp
              <select
                className="toolbar__select"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
              >
                <option value="ending">Sắp kết thúc trước</option>
                <option value="price">Giá cao nhất</option>
              </select>
            </label>
          </div>

          <p className="toolbar__count">{visible.length} phiên đấu giá</p>

          {visible.length === 0 ? (
            <div className="empty card">
              <p>Không có phiên nào phù hợp bộ lọc.</p>
            </div>
          ) : (
            <div className="grid grid--3">
              {visible.map((auction) => (
                <AuctionCard key={auction.id} auction={auction} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
