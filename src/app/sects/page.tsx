'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { joinSect, leaveSect } from '@/lib/auth'
import { SECT_RANKS, SECT_RANK_COLORS, SECT_RANK_COLORS as SECT_RANK_BG, type SectRank } from '@/types'
import { Users, Crown, Shield, Star, TrendingUp, LogIn, LogOut, CheckCircle, AlertTriangle, Search } from 'lucide-react'

interface Sect {
  id: string
  name: string
  description: string
  rank: SectRank
  member_count: number
  leader_id?: string | null
  created_at: string
}

const rankIcons: Record<SectRank, typeof Crown> = {
  '圣地': Crown,
  '顶级宗门': Star,
  '大门派': Shield,
  '中等门派': TrendingUp,
  '小门派': Users,
}

const rankBgColors: Record<SectRank, string> = {
  '圣地': 'bg-gold-500/10',
  '顶级宗门': 'bg-purple-500/10',
  '大门派': 'bg-blue-500/10',
  '中等门派': 'bg-green-500/10',
  '小门派': 'bg-gray-500/10',
}

const leaderNames: Record<string, string> = {
  '太虚剑宗': '剑尊·凌云',
  '丹霞宗': '丹圣·药尘',
  '万佛寺': '方丈·慧空',
  '天机阁': '阁主·天机子',
  '青云门': '掌门·青云子',
  '魔焰教': '教主·魔尊',
  '碧水宫': '宫主·水月',
  '铁剑门': '门主·铁心',
  '灵兽山': '山主·兽王',
  '清风观': '观主·清风',
}

export default function SectsPage() {
  const { session, player } = useAuth()
  const [rankFilter, setRankFilter] = useState<SectRank | '全部'>('全部')
  const [search, setSearch] = useState('')
  const [sects, setSects] = useState<Sect[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [currentSect, setCurrentSect] = useState<Sect | null>(null)

  useEffect(() => {
    fetchSects()
  }, [])

  useEffect(() => {
    if (player?.sect_id) {
      fetchCurrentSect(player.sect_id)
    } else {
      setCurrentSect(null)
    }
  }, [player])

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [notification])

  const fetchSects = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase.from('sects').select('*').order('member_count', { ascending: false })
      if (error) throw error
      setSects(data as Sect[])
    } catch (error) {
      console.error('获取宗门数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCurrentSect = async (sectId: string) => {
    try {
      const { data, error } = await supabase.from('sects').select('*').eq('id', sectId).single()
      if (error) throw error
      setCurrentSect(data as Sect)
    } catch (error) {
      console.error('获取当前宗门失败:', error)
    }
  }

  const handleJoinSect = async (sect: Sect) => {
    if (!session?.user.id || !player) {
      setNotification({ type: 'error', message: '请先登录' })
      return
    }

    if (player.sect_id) {
      setNotification({ type: 'error', message: '你已经加入了宗门，请先退出当前宗门' })
      return
    }

    setActionLoading(sect.id)

    try {
      const result = await joinSect(session.user.id, sect.id)
      if (result.success) {
        setNotification({ type: 'success', message: `成功加入【${sect.name}】！` })
        fetchSects()
      } else {
        setNotification({ type: 'error', message: result.message })
      }
    } catch (error) {
      setNotification({ type: 'error', message: '加入失败' })
    } finally {
      setActionLoading(null)
    }
  }

  const handleLeaveSect = async () => {
    if (!session?.user.id || !player) return

    setActionLoading('leave')

    try {
      const result = await leaveSect(session.user.id)
      if (result.success) {
        setNotification({ type: 'success', message: '已退出宗门' })
        setCurrentSect(null)
        fetchSects()
      } else {
        setNotification({ type: 'error', message: result.message })
      }
    } catch (error) {
      setNotification({ type: 'error', message: '退出失败' })
    } finally {
      setActionLoading(null)
    }
  }

  const filtered = sects.filter((sect) => {
    if (search && !sect.name.includes(search) && !sect.description.includes(search)) return false
    if (rankFilter !== '全部' && sect.rank !== rankFilter) return false
    return true
  })

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {notification && (
        <div className={`fixed top-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg text-white font-medium z-50 transition-all ${
          notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'
        }`}>
          {notification.message}
        </div>
      )}

      <h1 className="text-3xl font-bold mb-2">
        <span className="glow-text">宗门</span>
      </h1>
      <p className="text-dark-400 mb-8">天下宗门林立，择一而入</p>

      {!session && (
        <div className="card mb-6 p-4 bg-yellow-500/10 border-yellow-500/30">
          <div className="flex items-center gap-3 text-yellow-400">
            <AlertTriangle size={20} />
            <p>请先登录，才能加入宗门</p>
          </div>
        </div>
      )}

      {currentSect && player && (
        <div className={`card mb-6 border ${rankBgColors[currentSect.rank]} border-opacity-30`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-xl ${rankBgColors[currentSect.rank]} flex items-center justify-center`}>
                {(() => {
                  const Icon = rankIcons[currentSect.rank]
                  return <Icon size={32} className={SECT_RANK_COLORS[currentSect.rank]} />
                })()}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-xl font-bold text-dark-100">{currentSect.name}</h2>
                  <span className={`text-sm px-2 py-0.5 rounded-full ${rankBgColors[currentSect.rank]} ${SECT_RANK_COLORS[currentSect.rank]}`}>
                    {currentSect.rank}
                  </span>
                </div>
                <p className="text-sm text-dark-400">掌门：{leaderNames[currentSect.name] || '未知'} · 弟子：{currentSect.member_count.toLocaleString()}</p>
              </div>
            </div>
            <button
              onClick={handleLeaveSect}
              disabled={actionLoading === 'leave'}
              className="px-5 py-2.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              {actionLoading === 'leave' ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-400"></div>
              ) : (
                <LogOut size={16} />
              )}
              退出宗门
            </button>
          </div>
        </div>
      )}

      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
            <input
              type="text"
              placeholder="搜索宗门名称..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field w-full pl-10"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setRankFilter('全部')}
              className={`px-4 py-2 rounded-lg text-sm transition-all ${
                rankFilter === '全部' ? 'bg-spirit-600 text-white' : 'bg-dark-700 text-dark-400 hover:text-dark-200'
              }`}
            >
              全部
            </button>
            {SECT_RANKS.map((rank) => (
              <button
                key={rank}
                onClick={() => setRankFilter(rank)}
                className={`px-4 py-2 rounded-lg text-sm transition-all ${
                  rankFilter === rank ? 'bg-spirit-600 text-white' : 'bg-dark-700 text-dark-400 hover:text-dark-200'
                }`}
              >
                {rank}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spirit-600 mx-auto"></div>
          <p className="mt-4 text-dark-400">加载中...</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((sect) => {
            const Icon = rankIcons[sect.rank]
            const isCurrent = player?.sect_id === sect.id
            const isActionLoading = actionLoading === sect.id

            return (
              <div key={sect.id} className={`card-hover group relative ${isCurrent ? 'ring-2 ring-spirit-500/50' : ''}`}>
                {isCurrent && (
                  <div className="absolute top-3 right-3">
                    <div className="w-8 h-8 rounded-full bg-spirit-500/20 flex items-center justify-center">
                      <CheckCircle size={18} className="text-spirit-400" />
                    </div>
                  </div>
                )}

                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-14 h-14 rounded-xl ${rankBgColors[sect.rank]} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <Icon size={28} className={SECT_RANK_COLORS[sect.rank]} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-dark-100">{sect.name}</h3>
                      <span className={`text-sm ${SECT_RANK_COLORS[sect.rank]}`}>{sect.rank}</span>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-dark-400 mb-4 line-clamp-2">{sect.description}</p>

                <div className="flex items-center gap-4 text-sm text-dark-400 mb-4">
                  <span className="flex items-center gap-1">
                    <Users size={16} /> {sect.member_count.toLocaleString()} 弟子
                  </span>
                  <span className="flex items-center gap-1">
                    <Crown size={16} /> {leaderNames[sect.name] || '未知'}
                  </span>
                </div>

                <div className="flex gap-2 pt-4 border-t border-dark-700">
                  {isCurrent ? (
                    <button className="flex-1 py-2 px-4 rounded-lg bg-spirit-500/20 text-spirit-400 text-sm font-medium flex items-center justify-center gap-2">
                      <CheckCircle size={16} />
                      已加入
                    </button>
                  ) : (
                    <button
                      onClick={() => handleJoinSect(sect)}
                      disabled={isActionLoading || !session || !!player?.sect_id}
                      className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                        isActionLoading
                          ? 'bg-dark-700 text-dark-400'
                          : !session || player?.sect_id
                          ? 'bg-dark-700 text-dark-500 cursor-not-allowed'
                          : 'btn-primary'
                      }`}
                    >
                      {isActionLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          加入中...
                        </>
                      ) : (
                        <>
                          <LogIn size={16} />
                          {player?.sect_id ? '已有宗门' : '申请加入'}
                        </>
                      )}
                    </button>
                  )}
                  <button className="px-4 py-2 rounded-lg bg-dark-700 text-dark-300 hover:text-dark-100 text-sm transition-colors">
                    详情
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-16 text-dark-500">
          <Users size={48} className="mx-auto mb-4 opacity-50" />
          <p>没有找到匹配的宗门</p>
        </div>
      )}
    </div>
  )
}