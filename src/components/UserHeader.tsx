'use client'

import { Coins, LogOut, User } from 'lucide-react'
import { useAuth } from '@/lib/auth'
import { REALM_COLORS, REALM_BG_COLORS } from '@/types'

export default function UserHeader() {
  const { session, player, loading, signOut } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center gap-2">
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-spirit-600"></div>
        <span className="text-sm text-dark-400">加载中...</span>
      </div>
    )
  }

  if (!session || !player) {
    return null
  }

  return (
    <div className="flex items-center gap-4">
      {/* 灵石 */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-dark-700 rounded-lg">
        <Coins size={18} className="text-gold-400" />
        <span className="text-gold-400 font-bold">{player.spirit_stones.toLocaleString()}</span>
      </div>
      
      {/* 境界 */}
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${REALM_BG_COLORS[player.realm]}`}>
        <span className={`font-bold ${REALM_COLORS[player.realm]}`}>{player.realm}</span>
      </div>
      
      {/* 名字 */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-dark-700 rounded-lg">
        <User size={16} className="text-dark-400" />
        <span className="text-dark-200">{player.username}</span>
      </div>
      
      {/* 登出 */}
      <button
        onClick={signOut}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-dark-700 rounded-lg text-dark-400 hover:text-dark-200 transition-colors"
      >
        <LogOut size={16} />
        <span>登出</span>
      </button>
    </div>
  )
}