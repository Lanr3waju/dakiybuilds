import { useEffect, useState, useContext } from 'react'
import { DakiyStore } from '@/context/context'
import addCommasToMoney from '../utils/addCommasToNos'
import extractDate from '../utils/extractDateFromTimestamp'
import { AttachFile, ReceiptLong } from '@mui/icons-material'

function Payments() {
  const { expenditures, project } = useContext(DakiyStore)
  const [localExpenditures, setLocalExpenditures] = useState([])

  useEffect(() => {
    if (expenditures) setLocalExpenditures(expenditures)
  }, [expenditures])

  return (
    <section className="mt-4">
      <div className="overflow-x-auto rounded-xl border border-line bg-panel shadow-sm">
        <table className="table w-full">
          <thead>
            <tr className="border-b border-line bg-canvas/60 font-Jakarta text-[11px] font-semibold uppercase tracking-wider text-steel">
              <th className="p-3 text-left">Amount ({project?.currency || 'USD'})</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-left">Description</th>
              <th className="p-3 text-left">Beneficiary</th>
              <th className="p-3 text-left">Recorded By</th>
              <th className="p-3 text-center">Receipt / Evidence</th>
              <th className="p-3 text-right">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {!localExpenditures || localExpenditures.length === 0 ? (
              <tr>
                <td colSpan="7" className="p-8 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <ReceiptLong className="text-steel/50" sx={{ fontSize: 32 }} />
                    <p className="mt-2 font-Jakarta text-sm font-medium text-concrete">
                      No expenditures recorded yet
                    </p>
                    <p className="mt-0.5 font-Jakarta text-xs text-steel">
                      Register an expense to start tracking budget burn.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              localExpenditures.map(
                ({
                  id,
                  amount,
                  category,
                  description,
                  beneficiary,
                  added_by_name,
                  evidence_url,
                  created_at,
                }) => (
                  <tr key={id} className="transition-colors hover:bg-canvas/50">
                    <td className="p-3 font-Jakarta text-sm font-bold tabular-nums text-concrete">
                      {addCommasToMoney(amount)}
                    </td>
                    <td className="p-3 font-Jakarta text-xs font-medium text-concrete">
                      <span className="rounded-md border border-line/60 bg-canvas px-2 py-0.5 text-steel">
                        {category || 'General'}
                      </span>
                    </td>
                    <td className="max-w-xs truncate p-3 font-Jakarta text-xs text-steel" title={description}>
                      {description || '—'}
                    </td>
                    <td className="p-3 font-Jakarta text-xs font-medium capitalize text-concrete">
                      {beneficiary || '—'}
                    </td>
                    <td className="p-3 font-Jakarta text-xs capitalize text-steel">
                      {added_by_name || '—'}
                    </td>
                    <td className="p-3 text-center">
                      {evidence_url ? (
                        <a
                          href={evidence_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-2 py-1 font-Jakarta text-[11px] font-semibold text-chalk transition-colors hover:border-chalk hover:bg-chalk/10"
                        >
                          <AttachFile fontSize="inherit" />
                          View
                        </a>
                      ) : (
                        <span className="text-steel">—</span>
                      )}
                    </td>
                    <td className="p-3 text-right font-Jakarta text-xs tabular-nums text-steel">
                      {extractDate(created_at)}
                    </td>
                  </tr>
                )
              )
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default Payments
