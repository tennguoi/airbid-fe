import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  organizationsApi,
  type Organization,
  type OrganizationType,
  type OrganizationVerificationStatus,
  type Verification,
} from '../../api/organizations'
import { errorMessage } from '../../lib/errorMessages'

const ORG_TYPE_LABEL: Record<OrganizationType, string> = {
  ADVERTISER: 'Doanh nghiệp quảng cáo',
  STATION: 'Đài phát thanh',
}

// Đồng bộ với @Pattern trong CreateOrganizationRequest (backend)
const TAX_CODE_PATTERN = /^\d{10}(-\d{3})?$/
const PHONE_PATTERN = /^0\d{9,10}$/
const DOCUMENT_URL_PATTERN = /^https?:\/\/\S+$/

const STATUS_LABEL: Record<OrganizationVerificationStatus, string> = {
  UNVERIFIED: 'Chưa gửi hồ sơ',
  PENDING: 'Đang chờ xét duyệt',
  NEEDS_INFO: 'Cần bổ sung thông tin',
  REJECTED: 'Bị từ chối',
  VERIFIED: 'Đã xác minh',
  SUSPENDED: 'Bị tạm ngưng',
}

const STATUS_STYLE: Record<OrganizationVerificationStatus, React.CSSProperties> = {
  UNVERIFIED: { background: '#f1f5f9', color: '#475569' },
  PENDING: { background: '#fef9c3', color: '#854d0e' },
  NEEDS_INFO: { background: '#ffedd5', color: '#9a3412' },
  REJECTED: { background: '#fee2e2', color: '#991b1b' },
  VERIFIED: { background: '#dcfce7', color: '#166534' },
  SUSPENDED: { background: '#fee2e2', color: '#991b1b' },
}

const DECISION_LABEL: Record<string, string> = {
  VERIFIED: 'Đã xác minh',
  NEEDS_INFO: 'Yêu cầu bổ sung',
  REJECTED: 'Từ chối',
  SUSPENDED: 'Tạm ngưng',
}

function StatusBadge({ status }: { status: OrganizationVerificationStatus }) {
  return (
    <span style={{
      padding: '2px 10px',
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 600,
      ...STATUS_STYLE[status],
    }}>
      {STATUS_LABEL[status]}
    </span>
  )
}

export function OrganizationSection() {
  const [orgs, setOrgs] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [orgType, setOrgType] = useState<OrganizationType>('ADVERTISER')
  const [taxCode, setTaxCode] = useState('')
  const [contactPhone, setContactPhone] = useState('')

  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [createdOrg, setCreatedOrg] = useState<Organization | null>(null)

  // Xác minh tổ chức (P1-02)
  const [selectedOrgId, setSelectedOrgId] = useState<string>('')
  const [documentUrl, setDocumentUrl] = useState('')
  const [licenseNo, setLicenseNo] = useState('')
  const [verifyNote, setVerifyNote] = useState('')
  const [verifyError, setVerifyError] = useState<string | null>(null)
  const [verifying, setVerifying] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [history, setHistory] = useState<Verification[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)

  const fetchOrgs = useCallback(async () => {
    try {
      const list = await organizationsApi.listMine()
      setOrgs(list)
      setSelectedOrgId((prev) => {
        if (prev && list.some((o) => o.id === prev)) return prev
        const ownerOrg = list.find((o) => o.myRole === 'OWNER' || o.myRole === 'MANAGER')
        return ownerOrg?.id ?? ''
      })
    } catch (err) {
      setLoadError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // fetchOrgs chi dat state sau khi await - rule bao loi sai cho ham async
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchOrgs()
  }, [fetchOrgs])

  const selectOrg = (orgId: string) => {
    if (orgId === selectedOrgId) return
    setSelectedOrgId(orgId)
    setSubmitted(false)
    setVerifyError(null)
    setHistory([])
    void fetchHistory(orgId)
  }

  const selectedOrg = orgs.find((o) => o.id === selectedOrgId)

  const fetchHistory = useCallback(async (orgId: string) => {
    setHistoryLoading(true)
    try {
      const list = await organizationsApi.listVerifications(orgId)
      setHistory(list)
    } catch {
      setHistory([])
    } finally {
      setHistoryLoading(false)
    }
  }, [])

  const onSubmitOrg = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    setCreatedOrg(null)

    if (!name.trim()) {
      setFormError('Vui lòng nhập tên tổ chức.')
      return
    }
    const trimmedTaxCode = taxCode.trim()
    if (trimmedTaxCode && !TAX_CODE_PATTERN.test(trimmedTaxCode)) {
      setFormError('Mã số thuế gồm 10 chữ số (hoặc 13 chữ số dạng 0101234567-001).')
      return
    }
    const trimmedPhone = contactPhone.trim()
    if (trimmedPhone && !PHONE_PATTERN.test(trimmedPhone)) {
      setFormError('Số điện thoại không hợp lệ, ví dụ: 0901234567.')
      return
    }

    setSubmitting(true)
    try {
      const created = await organizationsApi.create({
        name: name.trim(),
        orgType,
        taxCode: trimmedTaxCode || undefined,
        contactPhone: trimmedPhone || undefined,
      })
      setCreatedOrg(created)
      setOrgs((prev) => [created, ...prev])
      setSelectedOrgId(created.id)
      setName('')
      setTaxCode('')
      setContactPhone('')
    } catch (err) {
      setFormError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const canManage = selectedOrg?.myRole === 'OWNER' || selectedOrg?.myRole === 'MANAGER'
  const canSubmitVerification =
    canManage &&
    (selectedOrg?.verificationStatus === 'UNVERIFIED' ||
      selectedOrg?.verificationStatus === 'NEEDS_INFO' ||
      selectedOrg?.verificationStatus === 'REJECTED')

  const onSubmitVerification = async (e: FormEvent) => {
    e.preventDefault()
    if (!selectedOrg) return
    setVerifyError(null)
    setSubmitted(false)

    const url = documentUrl.trim()
    if (!url) {
      setVerifyError('Vui lòng dán link giấy tờ pháp lý (Google Drive, v.v.).')
      return
    }
    if (!DOCUMENT_URL_PATTERN.test(url)) {
      setVerifyError('Link giấy tờ phải bắt đầu bằng http:// hoặc https://.')
      return
    }

    setVerifying(true)
    try {
      await organizationsApi.submitVerification(selectedOrg.id, {
        documentUrl: url,
        businessLicenseNo: licenseNo.trim() || undefined,
        note: verifyNote.trim() || undefined,
      })
      setSubmitted(true)
      setDocumentUrl('')
      setLicenseNo('')
      setVerifyNote('')
      await fetchOrgs()
      await fetchHistory(selectedOrg.id)
    } catch (err) {
      setVerifyError(errorMessage(err))
    } finally {
      setVerifying(false)
    }
  }

  return (
    <section className="account-card" style={{ marginTop: 24 }}>
      <h2>Hồ sơ tổ chức (P1-01)</h2>
      <p style={{ color: '#64748b', marginBottom: 16 }}>
        Tạo hồ sơ tổ chức để xác định vai trò Doanh nghiệp quảng cáo hoặc Đài phát thanh. Người tạo
        sẽ trở thành Chủ tổ chức (OWNER).
      </p>

      {createdOrg && (
        <div
          role="status"
          style={{
            padding: 12,
            borderRadius: 8,
            background: '#ecfdf5',
            border: '1px solid #6ee7b7',
            color: '#065f46',
            marginBottom: 16,
          }}
        >
          <strong>Tạo tổ chức thành công!</strong> Bạn là <strong>Chủ tổ chức (OWNER)</strong> của{' '}
          <strong>{createdOrg.name}</strong> — Loại:{' '}
          <strong>{ORG_TYPE_LABEL[createdOrg.orgType]}</strong>. Hãy gửi hồ sơ xác minh bên dưới để
          được tham gia đấu giá.
        </div>
      )}

      {formError && (
        <div
          role="alert"
          style={{
            padding: 12,
            borderRadius: 8,
            background: '#fef2f2',
            border: '1px solid #fca5a5',
            color: '#991b1b',
            marginBottom: 16,
          }}
        >
          {formError}
        </div>
      )}

      <form onSubmit={onSubmitOrg} noValidate style={{ display: 'grid', gap: 12, maxWidth: 520 }}>
        <div>
          <label htmlFor="org-name" style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
            Tên tổ chức *
          </label>
          <input
            id="org-name"
            type="text"
            maxLength={255}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ví dụ: Công ty TNHH Truyền thông ABC"
            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
          />
        </div>

        <div>
          <label htmlFor="org-type" style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
            Loại tổ chức *
          </label>
          <select
            id="org-type"
            value={orgType}
            onChange={(e) => setOrgType(e.target.value as OrganizationType)}
            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
          >
            <option value="ADVERTISER">Doanh nghiệp quảng cáo (Advertiser)</option>
            <option value="STATION">Đài phát thanh (Station)</option>
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label htmlFor="org-tax" style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
              Mã số thuế (tùy chọn)
            </label>
            <input
              id="org-tax"
              type="text"
              maxLength={64}
              value={taxCode}
              onChange={(e) => setTaxCode(e.target.value)}
              placeholder="010xxxxxxx"
              style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
            />
          </div>
          <div>
            <label htmlFor="org-phone" style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
              Số điện thoại (tùy chọn)
            </label>
            <input
              id="org-phone"
              type="text"
              maxLength={32}
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="090xxxxxxx"
              style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
            />
          </div>
        </div>

        <div>
          <button type="submit" className="btn btn--dark" disabled={submitting}>
            {submitting ? 'Đang tạo...' : 'Tạo hồ sơ tổ chức'}
          </button>
        </div>
      </form>

      {/* ===== Xác minh tổ chức (P1-02) ===== */}
      <div style={{ marginTop: 32, borderTop: '1px solid #e2e8f0', paddingTop: 24 }}>
        <h2>Xác minh tổ chức (P1-02)</h2>
        <p style={{ color: '#64748b', marginBottom: 16 }}>
          Chỉ tổ chức <strong>Đã xác minh</strong> mới có thể tham gia đấu giá. Gửi hồ sơ giấy tờ
          pháp lý và theo dõi quyết định của sàn tại đây.
        </p>

        {loading && <p>Đang tải danh sách tổ chức...</p>}
        {!loading && orgs.length === 0 && (
          <p style={{ color: '#64748b' }}>
            Bạn chưa có tổ chức nào — hãy tạo hồ sơ tổ chức ở trên trước khi gửi hồ sơ xác minh.
          </p>
        )}

        {!loading && orgs.length > 0 && (
          <>
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="verify-org" style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                Chọn tổ chức
              </label>
              <select
                id="verify-org"
                value={selectedOrgId}
                onChange={(e) => selectOrg(e.target.value)}
                style={{ width: '100%', maxWidth: 520, padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
              >
                {orgs.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} — {ORG_TYPE_LABEL[o.orgType]}
                  </option>
                ))}
              </select>
            </div>

            {selectedOrg && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                  padding: 12,
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  marginBottom: 16,
                  maxWidth: 520,
                }}
              >
                <strong>Trạng thái:</strong>
                <StatusBadge status={selectedOrg.verificationStatus} />
                {!selectedOrg.canBid && (
                  <span style={{ color: '#991b1b', fontSize: 13 }}>
                    Chưa thể tham gia đấu giá — cần ở trạng thái «Đã xác minh».
                  </span>
                )}
                {selectedOrg.canBid && (
                  <span style={{ color: '#166534', fontSize: 13 }}>
                    Đủ điều kiện tham gia đấu giá.
                  </span>
                )}
              </div>
            )}

            {submitted && (
              <div
                role="status"
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: '#ecfdf5',
                  border: '1px solid #6ee7b7',
                  color: '#065f46',
                  marginBottom: 16,
                }}
              >
                <strong>Đã gửi hồ sơ!</strong> Hồ sơ đang chờ sàn xét duyệt — bạn sẽ thấy quyết định
                trong lịch sử bên dưới.
              </div>
            )}

            {verifyError && (
              <div
                role="alert"
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: '#fef2f2',
                  border: '1px solid #fca5a5',
                  color: '#991b1b',
                  marginBottom: 16,
                }}
              >
                {verifyError}
              </div>
            )}

            {selectedOrg && !canManage && (
              <p style={{ color: '#64748b' }}>
                Chỉ Chủ tổ chức (OWNER) hoặc Quản lý (MANAGER) mới có thể gửi hồ sơ xác minh.
              </p>
            )}

            {canSubmitVerification && (
              <form
                onSubmit={onSubmitVerification}
                noValidate
                style={{ display: 'grid', gap: 12, maxWidth: 520, marginBottom: 24 }}
              >
                <div>
                  <label htmlFor="verify-doc" style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                    Link giấy tờ pháp lý *
                  </label>
                  <input
                    id="verify-doc"
                    type="url"
                    maxLength={2048}
                    value={documentUrl}
                    onChange={(e) => setDocumentUrl(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label htmlFor="verify-license" style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                    Số giấy phép kinh doanh (tùy chọn)
                  </label>
                  <input
                    id="verify-license"
                    type="text"
                    maxLength={64}
                    value={licenseNo}
                    onChange={(e) => setLicenseNo(e.target.value)}
                    placeholder="0101234567"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label htmlFor="verify-note" style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                    Ghi chú cho sàn (tùy chọn)
                  </label>
                  <textarea
                    id="verify-note"
                    maxLength={1000}
                    rows={3}
                    value={verifyNote}
                    onChange={(e) => setVerifyNote(e.target.value)}
                    placeholder="Nội dung giải thích thêm cho người xét duyệt..."
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <button type="submit" className="btn btn--dark" disabled={verifying}>
                    {verifying ? 'Đang gửi hồ sơ...' : 'Gửi hồ sơ xác minh'}
                  </button>
                </div>
              </form>
            )}

            <h3>Lịch sử hồ sơ</h3>
            {historyLoading && <p>Đang tải lịch sử...</p>}
            {!historyLoading && history.length === 0 && (
              <p style={{ color: '#64748b' }}>Chưa có hồ sơ nào được gửi.</p>
            )}
            {!historyLoading && history.length > 0 && (
              <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 10, maxWidth: 640 }}>
                {history.map((v) => (
                  <li
                    key={v.id}
                    style={{
                      padding: 12,
                      border: '1px solid #e2e8f0',
                      borderRadius: 8,
                    }}
                  >
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <strong>Gửi lúc</strong> {new Date(v.createdAt).toLocaleString('vi-VN')}
                      {v.decision ? (
                        <span style={{
                          padding: '2px 10px',
                          borderRadius: 999,
                          fontSize: 12,
                          fontWeight: 600,
                          background: v.decision === 'VERIFIED' ? '#dcfce7' : '#fee2e2',
                          color: v.decision === 'VERIFIED' ? '#166534' : '#991b1b',
                        }}>
                          {DECISION_LABEL[v.decision] ?? v.decision}
                        </span>
                      ) : (
                        <span style={{
                          padding: '2px 10px',
                          borderRadius: 999,
                          fontSize: 12,
                          fontWeight: 600,
                          background: '#fef9c3',
                          color: '#854d0e',
                        }}>
                          Đang chờ xét duyệt
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 13, color: '#475569', marginTop: 6 }}>
                      Giấy tờ:{' '}
                      <a href={v.documentUrl} target="_blank" rel="noreferrer">
                        {v.documentUrl}
                      </a>
                      {v.businessLicenseNo && <> · Số GPKD: <strong>{v.businessLicenseNo}</strong></>}
                    </div>
                    {v.note && (
                      <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
                        Ghi chú của bạn: {v.note}
                      </div>
                    )}
                    {v.decisionNote && (
                      <div
                        style={{
                          fontSize: 13,
                          marginTop: 6,
                          padding: 8,
                          borderRadius: 6,
                          background: '#fff7ed',
                          color: '#9a3412',
                        }}
                      >
                        Phản hồi của sàn: {v.decisionNote}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <div style={{ marginTop: 24 }}>
        <h3>Tổ chức của tôi</h3>
        {loading && <p>Đang tải danh sách tổ chức...</p>}
        {loadError && <p style={{ color: '#991b1b' }}>{loadError}</p>}
        {!loading && !loadError && orgs.length === 0 && (
          <p style={{ color: '#64748b' }}>Bạn chưa tham gia hoặc tạo tổ chức nào.</p>
        )}
        {orgs.length > 0 && (
          <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 10 }}>
            {orgs.map((o) => (
              <li
                key={o.id}
                style={{
                  padding: 12,
                  border: '1px solid #e2e8f0',
                  borderRadius: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <div>
                  <strong>{o.name}</strong>{' '}
                  <span style={{ color: '#475569', fontSize: 13 }}>
                    ({ORG_TYPE_LABEL[o.orgType]})
                  </span>
                  <div style={{ fontSize: 13, color: '#64748b' }}>
                    Vai trò: <strong>{o.myRole}</strong>
                  </div>
                </div>
                <StatusBadge status={o.verificationStatus} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
