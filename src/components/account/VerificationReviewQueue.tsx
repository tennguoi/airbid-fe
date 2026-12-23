import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  organizationsApi,
  type OrganizationVerificationDecision,
  type PendingVerification,
} from '../../api/organizations'
import { errorMessage } from '../../lib/errorMessages'

const DECISIONS: { value: OrganizationVerificationDecision; label: string }[] = [
  { value: 'VERIFIED', label: 'Xác minh tổ chức' },
  { value: 'NEEDS_INFO', label: 'Yêu cầu bổ sung' },
  { value: 'REJECTED', label: 'Từ chối' },
  { value: 'SUSPENDED', label: 'Tạm ngưng' },
]

function VerificationReviewCard({
  submission,
  onReviewed,
}: {
  submission: PendingVerification
  onReviewed: () => Promise<void>
}) {
  const [decision, setDecision] = useState<OrganizationVerificationDecision>('VERIFIED')
  const [decisionNote, setDecisionNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const submitReview = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    if (decision !== 'VERIFIED' && !decisionNote.trim()) {
      setError('Nhập lý do khi yêu cầu bổ sung, từ chối hoặc tạm ngưng hồ sơ.')
      return
    }

    setSubmitting(true)
    try {
      await organizationsApi.reviewVerification(submission.organizationId, {
        decision,
        decisionNote: decisionNote.trim() || undefined,
      })
      await onReviewed()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <article
      style={{
        padding: 18,
        border: '1px solid #e2e8f0',
        borderRadius: 10,
        display: 'grid',
        gap: 12,
      }}
    >
      <div>
        <h3 style={{ margin: 0 }}>{submission.organizationName}</h3>
        <p style={{ margin: '4px 0', color: '#64748b' }}>
          {submission.organizationType === 'ADVERTISER' ? 'Doanh nghiệp quảng cáo' : 'Đài phát thanh'}
          {' · '}Gửi {new Date(submission.submittedAt).toLocaleString('vi-VN')}
        </p>
        <p style={{ margin: '4px 0' }}>
          Mã số thuế: {submission.taxCode || '—'}
          {submission.businessLicenseNo && <> · Số GPKD: {submission.businessLicenseNo}</>}
        </p>
        {submission.contactPhone && <p style={{ margin: '4px 0' }}>Điện thoại: {submission.contactPhone}</p>}
        {submission.submitterNote && (
          <p style={{ margin: '8px 0 0', color: '#475569' }}>
            Ghi chú người gửi: {submission.submitterNote}
          </p>
        )}
        <a href={submission.documentUrl} target="_blank" rel="noreferrer">
          Mở giấy tờ xác minh
        </a>
      </div>

      <form onSubmit={submitReview} style={{ display: 'grid', gap: 10, maxWidth: 520 }}>
        <div>
          <label htmlFor={`review-decision-${submission.verificationId}`} style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
            Quyết định
          </label>
          <select
            id={`review-decision-${submission.verificationId}`}
            value={decision}
            onChange={(event) => setDecision(event.target.value as OrganizationVerificationDecision)}
            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
          >
            {DECISIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        {decision !== 'VERIFIED' && (
          <div>
            <label htmlFor={`review-note-${submission.verificationId}`} style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
              Lý do *
            </label>
            <textarea
              id={`review-note-${submission.verificationId}`}
              value={decisionNote}
              maxLength={1000}
              rows={3}
              onChange={(event) => setDecisionNote(event.target.value)}
              style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
            />
          </div>
        )}
        {error && <p role="alert" style={{ color: '#991b1b', margin: 0 }}>{error}</p>}
        <div>
          <button type="submit" className="btn btn--dark" disabled={submitting}>
            {submitting ? 'Đang lưu quyết định...' : 'Gửi quyết định'}
          </button>
        </div>
      </form>
    </article>
  )
}

export function VerificationReviewQueue() {
  const [submissions, setSubmissions] = useState<PendingVerification[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const loadPending = useCallback(async () => {
    try {
      setSubmissions(await organizationsApi.listPendingVerifications())
      setError(null)
    } catch (err) {
      setError(errorMessage(err))
    }
  }, [])

  useEffect(() => {
    // Load asynchronously after the reviewer opens the account page.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadPending()
  }, [loadPending])

  return (
    <section className="account-card account-card--wide" aria-labelledby="verification-queue-title">
      <h2 id="verification-queue-title">Hồ sơ tổ chức chờ xác minh</h2>
      <p style={{ color: '#64748b' }}>
        Danh sách hồ sơ đang chờ xét duyệt. Mỗi quyết định được thông báo cho tổ chức trong lịch sử hồ sơ.
      </p>

      {error && (
        <div className="form-error" role="alert">{error}</div>
      )}
      {submissions === null && !error && <p role="status">Đang tải hồ sơ chờ duyệt...</p>}
      {submissions?.length === 0 && !error && (
        <p style={{ color: '#64748b' }}>Hiện không có hồ sơ nào đang chờ xét duyệt.</p>
      )}
      {submissions && submissions.length > 0 && (
        <div style={{ display: 'grid', gap: 12 }}>
          {submissions.map((submission) => (
            <VerificationReviewCard
              key={submission.verificationId}
              submission={submission}
              onReviewed={loadPending}
            />
          ))}
        </div>
      )}
      {error && (
        <button type="button" className="btn btn--outline" onClick={() => void loadPending()}>
          Thử tải lại
        </button>
      )}
    </section>
  )
}
