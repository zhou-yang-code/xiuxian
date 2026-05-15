'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { addExp } from '@/lib/auth'
import { REALMS, REALM_COLORS, REALM_BG_COLORS, REALM_EXP_REQUIREMENTS, type CultivationRealm } from '@/types'
import { TrendingUp, Zap, Heart, Shield, Swords, Timer, Gem, AlertTriangle, BookOpen } from 'lucide-react'

export default function CultivationPage() {
  const { session, player } = useAuth()
  const [exp, setExp] = useState(0)
  const [playerRealm, setPlayerRealm] = useState<CultivationRealm>('凡人')
  const [isCultivating, setIsCultivating] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [playerSkills, setPlayerSkills] = useState<{ id: string; name: string; level: number; quality: string }[]>([])
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const pendingExpRef = useRef(0)

  useEffect(() => {
    if (player) {
      setPlayerRealm(player.realm)
      setExp(player.exp)
      fetchPlayerSkills()
    }
  }, [player])

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  const fetchPlayerSkills = async () => {
    if (!session?.user.id) return
    try {
      const { data, error } = await supabase
        .from('player_skills')
        .select('skill_id, level, skills:skills(id, name, quality)')
        .eq('player_id', session.user.id)

      if (error) throw error
      
      const formatted = (data || []).map((item: any) => ({
        id: item.skill_id,
        name: Array.isArray(item.skills) ? item.skills[0]?.name || '未知功法' : (item.skills as any)?.name || '未知功法',
        level: item.level,
        quality: Array.isArray(item.skills) ? item.skills[0]?.quality || '凡品' : (item.skills as any)?.quality || '凡品',
      }))
      setPlayerSkills(formatted)
    } catch (error) {
      console.error('获取已学功法失败:', error)
    }
  }

  const saveToDatabase = useCallback(async (totalExp: number, realm: CultivationRealm) => {
    if (!session?.user.id) return
    setSaving(true)
    try {
      await addExp(session.user.id, totalExp - (player?.exp || 0))
      pendingExpRef.current = 0
    } catch (error) {
      console.error('保存修炼数据失败:', error)
    } finally {
      setSaving(false)
    }
  }, [session, player])

  const currentRealmIdx = REALMS.indexOf(playerRealm)
  const nextRealm = currentRealmIdx < REALMS.length - 1 ? REALMS[currentRealmIdx + 1] : null
  const requiredExp = REALM_EXP_REQUIREMENTS[playerRealm]
  const progress = requiredExp > 0 ? Math.min((exp / requiredExp) * 100, 100) : 100

  const startCultivation = () => {
    if (isCultivating) return
    setIsCultivating(true)
    setLog((prev) => [...prev, '✦ 你盘膝而坐，开始修炼...'])

    intervalRef.current = setInterval(() => {
      setExp((prev) => {
        const gain = Math.floor(Math.random() * 10) + 5
        const newExp = prev + gain
        pendingExpRef.current += gain

        setLog((l) => {
          const newLogs = [...l, `获得 ${gain} 点修为`]
          return newLogs.length > 50 ? newLogs.slice(-50) : newLogs
        })

        return newExp
      })
    }, 1500)
  }

  const stopCultivation = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setIsCultivating(false)
    setLog((prev) => [...prev, '停止了修炼。'])

    const totalExp = player ? player.exp + pendingExpRef.current : pendingExpRef.current
    let newRealm = playerRealm
    const realmKeys = Object.keys(REALM_EXP_REQUIREMENTS) as CultivationRealm[]
    const currentRealmIdx2 = realmKeys.indexOf(playerRealm)

    for (let i = currentRealmIdx2; i < realmKeys.length; i++) {
      const realmName = realmKeys[i]
      const required = REALM_EXP_REQUIREMENTS[realmName]
      if (required > 0 && totalExp >= required) {
        newRealm = realmKeys[Math.min(i + 1, realmKeys.length - 1)] as CultivationRealm
      }
    }

    if (session?.user.id) {
      saveToDatabase(totalExp, newRealm)
    }

    if (newRealm !== playerRealm) {
      setPlayerRealm(newRealm)
      setLog((prev) => [...prev, `✨ 突破！你已晋升至【${newRealm}】！`])
    }
  }

  const realmExp = player ? player.exp : exp
  const displayExp = player ? player.exp + pendingExpRef.current : exp

  const stats = player ? [
    { icon: Heart, label: '生命', value: `${player.hp}/${player.max_hp}`, color: 'text-red-400' },
    { icon: Zap, label: '法力', value: `${player.mp}/${player.max_mp}`, color: 'text-blue-400' },
    { icon: Swords, label: '攻击', value: player.attack, color: 'text-orange-400' },
    { icon: Shield, label: '防御', value: player.defense, color: 'text-green-400' },
    { icon: Gem, label: '身法', value: player.speed, color: 'text-purple-400' },
  ] : [
    { icon: Heart, label: '生命', value: 100, color: 'text-red-400' },
    { icon: Zap, label: '法力', value: 50, color: 'text-blue-400' },
    { icon: Swords, label: '攻击', value: 10, color: 'text-orange-400' },
    { icon: Shield, label: '防御', value: 5, color: 'text-green-400' },
    { icon: Gem, label: '身法', value: 10, color: 'text-purple-400' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">
        <span className="glow-text">修炼洞府</span>
      </h1>
      <p className="text-dark-400 mb-8">静心修炼，突破境界</p>

      {!session && (
        <div className="card mb-6 p-4 bg-yellow-500/10 border-yellow-500/30">
          <div className="flex items-center gap-3 text-yellow-400">
            <AlertTriangle size={20} />
            <p>请先登录，才能进行修炼</p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold">当前境界</h2>
                <p className={`text-2xl font-bold mt-1 ${REALM_COLORS[playerRealm]}`}>
                  {playerRealm}
                </p>
              </div>
              <div className={`w-16 h-16 rounded-full ${REALM_BG_COLORS[playerRealm]} flex items-center justify-center`}>
                <TrendingUp size={32} className={REALM_COLORS[playerRealm]} />
              </div>
            </div>

            {nextRealm && (
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-dark-400">修炼进度</span>
                  <span className="text-dark-300">
                    {displayExp.toLocaleString()} / {requiredExp.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-dark-700 rounded-full h-3 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-spirit-600 to-spirit-400 rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-xs text-dark-500 mt-1">
                  下一境界：<span className={REALM_COLORS[nextRealm]}>{nextRealm}</span>
                </p>
              </div>
            )}

            {saving && (
              <div className="mb-3 text-xs text-dark-400 flex items-center gap-1">
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-spirit-400"></div>
                保存中...
              </div>
            )}

            {nextRealm ? (
              <div className="flex gap-3">
                {!isCultivating ? (
                  <button onClick={startCultivation} disabled={!session} className={`flex-1 py-3 rounded-lg font-bold flex items-center justify-center gap-2 ${session ? 'btn-primary' : 'bg-dark-700 text-dark-500 cursor-not-allowed'}`}>
                    <Timer size={18} />
                    开始修炼
                  </button>
                ) : (
                  <button onClick={stopCultivation} className="flex-1 py-3 rounded-lg font-bold flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white transition-colors">
                    <Timer size={18} />
                    停止修炼
                  </button>
                )}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gold-400 text-lg font-bold">🎉 你已到达最高境界 - 真仙！</p>
                <p className="text-dark-400 text-sm mt-1">大道已成，飞升在即</p>
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <BookOpen size={18} className="text-spirit-400" />
              已学功法
            </h2>
            {playerSkills.length === 0 ? (
              <p className="text-dark-500 text-sm text-center py-4">尚未学习功法，去功法阁看看吧</p>
            ) : (
              <div className="space-y-2">
                {playerSkills.map((skill) => (
                  <div key={skill.id} className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                    <div>
                      <span className="text-dark-200 font-medium">{skill.name}</span>
                      <span className="text-dark-500 text-xs ml-2">{skill.quality}</span>
                    </div>
                    <span className="text-spirit-400 text-sm font-bold">Lv.{skill.level}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="text-lg font-bold mb-4">修炼日志</h2>
            <div className="bg-dark-900 rounded-lg p-4 h-48 overflow-y-auto scrollbar-thin">
              {log.length === 0 ? (
                <p className="text-dark-500 text-center py-8">点击"开始修炼"踏上仙途...</p>
              ) : (
                log.map((entry, i) => (
                  <p
                    key={i}
                    className={`text-sm py-0.5 ${
                      entry.includes('突破') ? 'text-gold-400 font-bold' : 'text-dark-300'
                    }`}
                  >
                    {entry}
                  </p>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h2 className="text-lg font-bold mb-4">属性面板</h2>
            <div className="space-y-3">
              {stats.map((stat) => (
                <div key={stat.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <stat.icon size={18} className={stat.color} />
                    <span className="text-dark-300">{stat.label}</span>
                  </div>
                  <span className="font-bold text-dark-100">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-bold mb-4">境界一览</h2>
            <div className="space-y-2">
              {REALMS.map((realm, i) => {
                const isCurrent = realm === playerRealm
                const isPast = i < currentRealmIdx
                const expReq = REALM_EXP_REQUIREMENTS[realm]
                return (
                  <div
                    key={realm}
                    className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
                      isCurrent
                        ? `${REALM_BG_COLORS[realm]} border border-current`
                        : isPast
                        ? 'opacity-50'
                        : ''
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      i <= currentRealmIdx ? 'bg-spirit-600 text-white' : 'bg-dark-700 text-dark-400'
                    }`}>
                      {i <= currentRealmIdx ? '✓' : i + 1}
                    </div>
                    <span className={`text-sm ${REALM_COLORS[realm]} font-medium`}>{realm}</span>
                    {expReq > 0 && (
                      <span className="text-xs text-dark-500 ml-auto">{expReq.toLocaleString()} EXP</span>
                    )}
                    {isCurrent && (
                      <span className="text-xs text-spirit-400 font-bold">当前</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}