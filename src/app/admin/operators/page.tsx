'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Building2, CheckCircle, XCircle, Loader2, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { formatDate } from '@/lib/utils'

export default function AdminOperatorsPage() {
  const { data: session } = useSession()
  const [operators, setOperators] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchOperators = async () => {
    const res = await fetch('/api/admin/operators')
    const data = await res.json()
    setOperators(data.operators || [])
    setLoading(false)
  }

  useEffect(() => { if (session?.user.role === 'ADMIN') fetchOperators() }, [session])

  const handleAction = async (operatorId: string, action: 'approve' | 'suspend' | 'delete') => {
    if (action === 'delete' && !confirm('Remove this operator? This action cannot be undone.')) return
    setActionLoading(operatorId + action)
    try {
      const res = await fetch(`/api/admin/operators/${operatorId}`, {
        method: action === 'delete' ? 'DELETE' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: action === 'delete' ? undefined : JSON.stringify({ action }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Action failed')
      toast.success(action === 'approve' ? 'Operator approved!' : action === 'suspend' ? 'Operator suspended' : 'Operator removed')
      fetchOperators()
    } catch (err: any) {
      toast.error(err.message || 'Action failed')
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Operators</h1>
        <p className="text-gray-500 text-sm mt-1">Approve and manage bus operators on the platform</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-48"><Loader2 className="w-6 h-6 animate-spin text-primary-600" /></div>
      ) : operators.length === 0 ? (
        <div className="card text-center py-16">
          <Building2 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="font-semibold text-gray-500">No operators registered</p>
        </div>
      ) : (
        <div className="space-y-4">
          {operators.map((op) => (
            <div key={op.id} className="card flex items-center gap-5">
              <div className="w-12 h-12 bg-primary-100 rounded-2xl flex items-center justify-center text-xl shrink-0">🚌</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <h3 className="font-bold text-gray-900">{op.name}</h3>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${op.isApproved ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                    {op.isApproved ? 'Approved' : 'Pending'}
                  </span>
                </div>
                <p className="text-sm text-gray-500">{op.contactEmail}</p>
                <p className="text-xs text-gray-400 mt-0.5">Joined {formatDate(op.createdAt)} · {op._count?.routes || 0} routes · {op._count?.buses || 0} buses</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!op.isApproved ? (
                  <button
                    onClick={() => handleAction(op.id, 'approve')}
                    disabled={actionLoading === op.id + 'approve'}
                    className="flex items-center gap-1.5 px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    {actionLoading === op.id + 'approve' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                    Approve
                  </button>
                ) : (
                  <button
                    onClick={() => handleAction(op.id, 'suspend')}
                    disabled={actionLoading === op.id + 'suspend'}
                    className="flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-600 text-sm font-semibold rounded-xl hover:bg-red-100 border border-red-100 transition-colors disabled:opacity-50"
                  >
                    {actionLoading === op.id + 'suspend' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                    Suspend
                  </button>
                )}
                <button
                  onClick={() => handleAction(op.id, 'delete')}
                  disabled={actionLoading === op.id + 'delete'}
                  className="flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-600 text-sm font-semibold rounded-xl hover:bg-red-100 border border-red-100 transition-colors disabled:opacity-50"
                >
                  {actionLoading === op.id + 'delete' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
