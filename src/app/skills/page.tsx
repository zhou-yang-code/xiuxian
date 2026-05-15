'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { learnSkill } from '@/lib/auth'
import { SKILL_QUALITIES, SKILL_TYPES, QUALITY_COLORS, REALMS, type SkillQuality, type SkillType, type CultivationRealm } from '@/types'
import { Search, Zap, Swords, Shield, Wind, Heart, BookOpen, Lock, CheckCircle } from 'lucide-react'

const skillIcons: Record<SkillType, typeof Swords> = {
  '攻击': Swords,
  '防御': Shield,
  '身法': Wind,
  '辅助': Heart,
  '心法': BookOpen,
}

const skillTypeColors: Record<SkillType, string> = {
  '攻击': 'text-red-400',
  '防御': 'text-blue-400',
  '身法': 'text-green-400',
  '辅助': 'text-pink-400',
  '心法': 'text-purple-400',
}

interface Skill {
  id: string
  name: string
  description: string
  quality: SkillQuality
  type: SkillType
  damage: number
  mp_cost: number
  required_realm: CultivationRealm
  price: number
  created_at: string
}

export default function SkillsPage() {
  const { session, player } = useAuth()
  const [qualityFilter, setQualityFilter] = useState<SkillQuality | '全部'>('全部')
  const [typeFilter, setTypeFilter] = useState<SkillType | '全部'>('全部')
  const [search, setSearch] = useState('')
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const [learningSkill, setLearningSkill] = useState<string | null>(null)
  const [learnedSkills, setLearnedSkills] = useState<Set<string>>(new Set())
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  useEffect(() => {
    fetchSkills()
    fetchLearnedSkills()
  }, [session])

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [notification])

  const fetchSkills = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase.from('skills').select('*')
      if (error) throw error
      setSkills(data as Skill[])
    } catch (error) {
      console.error('获取功法数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchLearnedSkills = async () => {
    if (!session?.user.id) return
    
    try {
      const { data, error } = await supabase
        .from('player_skills')
        .select('skill_id')
        .eq('player_id', session.user.id)
      
      if (error) throw error
      setLearnedSkills(new Set(data.map((item: { skill_id: string }) => item.skill_id)))
    } catch (error) {
      console.error('获取已学功法失败:', error)
    }
  }

  const handleLearnSkill = async (skill: Skill) => {
    if (!session?.user.id || !player) {
      setNotification({ type: 'error', message: '请先登录' })
      return
    }

    if (learnedSkills.has(skill.id)) {
      setNotification({ type: 'error', message: '已经学会此功法' })
      return
    }

    const playerRealmIndex = REALMS.indexOf(player.realm)
    const requiredRealmIndex = REALMS.indexOf(skill.required_realm)
    
    if (playerRealmIndex < requiredRealmIndex) {
      setNotification({ type: 'error', message: `境界不足，需要${skill.required_realm}` })
      return
    }

    if (player.spirit_stones < skill.price) {
      setNotification({ type: 'error', message: '灵石不足' })
      return
    }

    setLearningSkill(skill.id)
    
    try {
      const result = await learnSkill(session.user.id, skill.id, skill.price)
      
      if (result.success) {
        setNotification({ type: 'success', message: '学习成功' })
        setLearnedSkills(prev => new Set([...prev, skill.id]))
      } else {
        setNotification({ type: 'error', message: result.message })
      }
    } catch (error) {
      setNotification({ type: 'error', message: '学习失败' })
    } finally {
      setLearningSkill(null)
    }
  }

  const filtered = skills.filter((skill) => {
    if (search && !skill.name.includes(search) && !skill.description.includes(search)) return false
    if (qualityFilter !== '全部' && skill.quality !== qualityFilter) return false
    if (typeFilter !== '全部' && skill.type !== typeFilter) return false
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
        <span className="glow-text">功法阁</span>
      </h1>
      <p className="text-dark-400 mb-8">修炼功法，提升实力</p>

      {!session && (
        <div className="card mb-6 p-4 bg-yellow-500/10 border-yellow-500/30">
          <div className="flex items-center gap-3 text-yellow-400">
            <Lock size={20} />
            <p>请先登录，才能学习功法</p>
          </div>
        </div>
      )}

      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="搜索功法名称..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field w-full"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {SKILL_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => setTypeFilter(typeFilter === type ? '全部' : type)}
                className={`px-4 py-2 rounded-lg text-sm transition-all ${
                  typeFilter === type ? 'bg-spirit-600 text-white' : 'bg-dark-700 text-dark-400 hover:text-dark-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2 flex-wrap mt-4">
          {SKILL_QUALITIES.map((quality) => (
            <button
              key={quality}
              onClick={() => setQualityFilter(qualityFilter === quality ? '全部' : quality)}
              className={`px-4 py-2 rounded-lg text-sm transition-all ${
                qualityFilter === quality ? 'bg-spirit-600 text-white' : 'bg-dark-700 text-dark-400 hover:text-dark-200'
              }`}
            >
              <span className={QUALITY_COLORS[quality]}>{quality}</span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spirit-600 mx-auto"></div>
          <p className="mt-4 text-dark-400">加载中...</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((skill) => {
            const Icon = skillIcons[skill.type]
            const isLearned = learnedSkills.has(skill.id)
            const isLearning = learningSkill === skill.id
            
            return (
              <div key={skill.id} className="card-hover group relative">
                {isLearned && (
                  <div className="absolute top-4 right-4">
                    <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                      <CheckCircle size={18} className="text-green-400" />
                    </div>
                  </div>
                )}
                
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-dark-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Icon size={28} className={skillTypeColors[skill.type]} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-dark-100">{skill.name}</h3>
                      <span className={`text-sm ${QUALITY_COLORS[skill.quality]}`}>{skill.quality}</span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-dark-400 mb-4 line-clamp-2">{skill.description}</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2 text-dark-400">
                    <Swords size={14} className="text-red-400" />
                    <span>攻击: {skill.damage}</span>
                  </div>
                  <div className="flex items-center gap-2 text-dark-400">
                    <Zap size={14} className="text-blue-400" />
                    <span>消耗: {skill.mp_cost} MP</span>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-700">
                  <span className="text-sm text-dark-500">需求: {skill.required_realm}</span>
                  <span className="text-gold-400 font-bold">{skill.price.toLocaleString()} 灵石</span>
                </div>
                
                {isLearned ? (
                  <button className="w-full mt-4 py-2 px-4 rounded-lg bg-green-500/20 text-green-400 text-sm font-medium flex items-center justify-center gap-2">
                    <CheckCircle size={16} />
                    已学会
                  </button>
                ) : (
                  <button
                    onClick={() => handleLearnSkill(skill)}
                    disabled={isLearning || !session}
                    className={`w-full mt-4 py-2 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                      isLearning 
                        ? 'bg-dark-700 text-dark-400' 
                        : session
                          ? 'btn-primary' 
                          : 'bg-dark-700 text-dark-500 cursor-not-allowed'
                    }`}
                  >
                    {isLearning ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <BookOpen size={16} />
                    )}
                    {isLearning ? '学习中...' : session ? '学习' : '请登录'}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-16 text-dark-500">
          <BookOpen size={48} className="mx-auto mb-4 opacity-50" />
          <p>没有找到匹配的功法</p>
        </div>
      )}
    </div>
  )
}
