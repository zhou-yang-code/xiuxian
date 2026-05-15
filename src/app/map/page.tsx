'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { travelToLocation } from '@/lib/auth'
import { LOCATION_TYPES, REALMS, REALM_COLORS, type LocationType, type CultivationRealm } from '@/types'
import { MapPin, Mountain, Castle, Skull, Home, Compass, AlertTriangle, ChevronRight, Navigation, Gem, Footprints, Shield } from 'lucide-react'

const locationIcons: Record<LocationType, typeof MapPin> = {
  '城镇': Home,
  '山脉': Mountain,
  '秘境': Compass,
  '洞府': Castle,
  '战场': Skull,
  '禁地': AlertTriangle,
}

const locationColors: Record<LocationType, string> = {
  '城镇': 'text-green-400',
  '山脉': 'text-gray-400',
  '秘境': 'text-purple-400',
  '洞府': 'text-gold-400',
  '战场': 'text-red-400',
  '禁地': 'text-orange-400',
}

const locationBgColors: Record<LocationType, string> = {
  '城镇': 'bg-green-500/20',
  '山脉': 'bg-gray-500/20',
  '秘境': 'bg-purple-500/20',
  '洞府': 'bg-gold-500/20',
  '战场': 'bg-red-500/20',
  '禁地': 'bg-orange-500/20',
}

const locationBorderColors: Record<LocationType, string> = {
  '城镇': 'border-green-500/50',
  '山脉': 'border-gray-500/50',
  '秘境': 'border-purple-500/50',
  '洞府': 'border-gold-500/50',
  '战场': 'border-red-500/50',
  '禁地': 'border-orange-500/50',
}

interface Location {
  id: string
  name: string
  description: string
  type: LocationType
  danger_level: number
  min_realm: CultivationRealm
  created_at: string
}

const mapGrid = [
  [4, 3, 2, 7],
  [5, 0, 1, 6],
  [10, 9, 8, 11],
]

const mapRegionNames: Record<number, string> = {
  0: '青云城',
  1: '落霞镇',
  2: '太虚山',
  3: '万妖岭',
  4: '上古遗迹',
  5: '龙渊秘境',
  6: '散修洞府',
  7: '仙人洞府',
  8: '正魔战场',
  9: '古战场',
  10: '死亡沙漠',
  11: '幽冥鬼域',
}

const mapRegionCoords: Record<number, { x: number; y: number }> = {
  0: { x: 35, y: 50 },
  1: { x: 60, y: 55 },
  2: { x: 50, y: 25 },
  3: { x: 28, y: 22 },
  4: { x: 12, y: 15 },
  5: { x: 15, y: 55 },
  6: { x: 72, y: 45 },
  7: { x: 80, y: 20 },
  8: { x: 60, y: 75 },
  9: { x: 45, y: 78 },
  10: { x: 18, y: 80 },
  11: { x: 78, y: 80 },
}

const biomeColors: Record<string, string> = {
  '青云城': 'bg-green-900/40',
  '落霞镇': 'bg-yellow-900/30',
  '太虚山': 'bg-gray-800/50',
  '万妖岭': 'bg-red-900/20',
  '上古遗迹': 'bg-purple-900/30',
  '龙渊秘境': 'bg-blue-900/30',
  '散修洞府': 'bg-yellow-800/20',
  '仙人洞府': 'bg-gold-900/30',
  '正魔战场': 'bg-red-950/40',
  '古战场': 'bg-orange-950/40',
  '死亡沙漠': 'bg-yellow-950/40',
  '幽冥鬼域': 'bg-purple-950/50',
}

export default function MapPage() {
  const { session, player } = useAuth()
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null)
  const [locations, setLocations] = useState<Location[]>([])
  const [loading, setLoading] = useState(true)
  const [traveling, setTraveling] = useState(false)
  const [travelResult, setTravelResult] = useState<{ event?: string; reward?: string } | null>(null)
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)
  const [playerLocationId, setPlayerLocationId] = useState<string | null>(null)

  useEffect(() => {
    fetchLocations()
  }, [])

  useEffect(() => {
    if (player) {
      setPlayerLocationId(player.location_id)
    }
  }, [player])

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [notification])

  const fetchLocations = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase.from('locations').select('*')
      if (error) throw error
      setLocations(data as Location[])
    } catch (error) {
      console.error('获取地点数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const getLocationByName = (name: string) => locations.find((l) => l.name === name)

  const handleTravel = async () => {
    if (!session?.user.id || !player || !selectedLocation) {
      setNotification({ type: 'error', message: '请先登录' })
      return
    }

    if (selectedLocation.id === player.location_id) {
      setNotification({ type: 'info', message: '你已经在此地了' })
      return
    }

    const playerRealmIdx = REALMS.indexOf(player.realm)
    const requiredRealmIdx = REALMS.indexOf(selectedLocation.min_realm)

    if (playerRealmIdx < requiredRealmIdx) {
      setNotification({ type: 'error', message: `境界不足，需要${selectedLocation.min_realm}才能前往` })
      return
    }

    setTraveling(true)
    setTravelResult(null)

    try {
      const result = await travelToLocation(session.user.id, selectedLocation.id, selectedLocation.name)
      if (result.success) {
        setNotification({ type: 'success', message: result.message })
        setTravelResult({ event: result.event, reward: result.reward })
        setPlayerLocationId(selectedLocation.id)
      } else {
        setNotification({ type: 'error', message: result.message })
      }
    } catch (error) {
      setNotification({ type: 'error', message: '旅行失败' })
    } finally {
      setTraveling(false)
    }
  }

  const getLocNameIndex = (loc: Location) => {
    for (const [idx, name] of Object.entries(mapRegionNames)) {
      if (name === loc.name) return parseInt(idx)
    }
    return -1
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spirit-600 mx-auto"></div>
        <p className="mt-4 text-dark-400">加载地图中...</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {notification && (
        <div className={`fixed top-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg text-white font-medium z-50 transition-all ${
          notification.type === 'success' ? 'bg-green-600' : notification.type === 'error' ? 'bg-red-600' : 'bg-blue-600'
        }`}>
          {notification.message}
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">
            <span className="glow-text">修仙世界地图</span>
          </h1>
          <p className="text-dark-400 mt-1">点击地点查看详情，点击"前往探索"踏上旅程</p>
        </div>
        {player && playerLocationId && (
          <div className="flex items-center gap-2 px-4 py-2 bg-dark-700 rounded-lg">
            <Navigation size={18} className="text-spirit-400" />
            <span className="text-dark-300">
              当前位置：<span className="text-gold-400">{locations.find(l => l.id === playerLocationId)?.name || '未知'}</span>
            </span>
          </div>
        )}
      </div>

      {!session && (
        <div className="card mb-6 p-4 bg-yellow-500/10 border-yellow-500/30">
          <div className="flex items-center gap-3 text-yellow-400">
            <AlertTriangle size={20} />
            <p>请先登录，才能探索世界</p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3">
          <div className="card relative overflow-hidden min-h-[600px] p-0">
            <div className="absolute inset-0 bg-gradient-to-b from-spirit-950/40 via-dark-900 to-dark-950" />
            
            <div className="absolute top-4 left-4 z-10">
              <div className="flex items-center gap-2 text-xs text-dark-400">
                <span className="w-3 h-3 rounded-full bg-green-500/50" /> 城镇
                <span className="w-3 h-3 rounded-full bg-gray-500/50" /> 山脉
                <span className="w-3 h-3 rounded-full bg-purple-500/50" /> 秘境
                <span className="w-3 h-3 rounded-full bg-gold-500/50" /> 洞府
                <span className="w-3 h-3 rounded-full bg-red-500/50" /> 战场
                <span className="w-3 h-3 rounded-full bg-orange-500/50" /> 禁地
              </div>
            </div>

            <div className="relative w-full h-[600px] overflow-hidden">
              <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
                <defs>
                  <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
                    <path d="M 5 0 L 0 0 0 5" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.1" />
                  </pattern>
                </defs>
                
                <rect width="100" height="100" fill="url(#grid)" />

                {locations.map((loc) => {
                  const idx = getLocNameIndex(loc)
                  const coords = mapRegionCoords[idx]
                  const isCurrent = playerLocationId === loc.id
                  const isSelected = selectedLocation?.id === loc.id
                  
                  return (
                    <g key={loc.id} onClick={() => setSelectedLocation(loc)} className="cursor-pointer">
                      {isCurrent && (
                        <circle cx={coords.x} cy={coords.y} r="8" fill="none" stroke="#3b82f6" strokeWidth="0.5" opacity="0.6">
                          <animate attributeName="r" from="8" to="12" dur="1.5s" repeatCount="indefinite" />
                          <animate attributeName="opacity" from="0.6" to="0" dur="1.5s" repeatCount="indefinite" />
                        </circle>
                      )}

                      {isSelected && (
                        <circle cx={coords.x} cy={coords.y} r="7" fill="none" stroke="white" strokeWidth="0.3" opacity="0.5">
                          <animate attributeName="r" from="7" to="10" dur="1s" repeatCount="indefinite" />
                        </circle>
                      )}

                      <circle
                        cx={coords.x}
                        cy={coords.y}
                        r={isCurrent ? "5" : isSelected ? "4.5" : "3.5"}
                        fill={loc.type === '城镇' ? '#22c55e' : loc.type === '山脉' ? '#9ca3af' : loc.type === '秘境' ? '#a855f7' : loc.type === '洞府' ? '#eab308' : loc.type === '战场' ? '#ef4444' : '#f97316'}
                        opacity={isCurrent || isSelected ? "1" : "0.7"}
                        stroke={isCurrent ? '#3b82f6' : 'none'}
                        strokeWidth="0.5"
                      />

                      <text
                        x={coords.x}
                        y={coords.y - (idx >= 0 ? 6 : 5)}
                        textAnchor="middle"
                        fill="white"
                        fontSize="2.8"
                        fontWeight="bold"
                        className="pointer-events-none"
                        style={{ textShadow: '0 0 4px rgba(0,0,0,0.8)' }}
                      >
                        {loc.name}
                      </text>

                      {isCurrent && (
                        <text
                          x={coords.x}
                          y={coords.y + 8}
                          textAnchor="middle"
                          fill="#60a5fa"
                          fontSize="2"
                          className="pointer-events-none"
                        >
                          ▼ 你在这里
                        </text>
                      )}
                    </g>
                  )
                })}

                {locations.slice(0, 4).map((_, i) => {
                  const paths = [
                    'M35,46 L60,50', 'M60,50 L50,30', 'M35,46 L50,30', 'M50,30 L28,26',
                  ]
                  return (
                    <path key={i} d={paths[i]} stroke="rgba(255,255,255,0.08)" strokeWidth="0.3" strokeDasharray="2,2" fill="none" />
                  )
                })}
              </svg>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          {selectedLocation ? (
            <div className={`card border ${locationBorderColors[selectedLocation.type]}`}>
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-14 h-14 rounded-xl ${locationBgColors[selectedLocation.type]} flex items-center justify-center`}>
                  {(() => {
                    const Icon = locationIcons[selectedLocation.type]
                    return <Icon size={28} className={locationColors[selectedLocation.type]} />
                  })()}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-dark-100">{selectedLocation.name}</h2>
                  <span className={`text-sm ${locationColors[selectedLocation.type]}`}>{selectedLocation.type}</span>
                </div>
              </div>

              <p className="text-sm text-dark-400 mb-4 leading-relaxed">{selectedLocation.description}</p>

              <div className="space-y-2 mb-4 p-4 bg-dark-900 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span className="text-dark-400 flex items-center gap-1">
                    <Shield size={14} /> 危险等级
                  </span>
                  <span className="text-red-400">{'⭐'.repeat(selectedLocation.danger_level)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-dark-400 flex items-center gap-1">
                    <Gem size={14} /> 最低境界
                  </span>
                  <span className={`font-medium ${REALM_COLORS[selectedLocation.min_realm]}`}>
                    {selectedLocation.min_realm}
                  </span>
                </div>
                {player && (
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-400 flex items-center gap-1">
                      <Footprints size={14} /> 你的境界
                    </span>
                    <span className={`font-medium ${REALM_COLORS[player.realm]}`}>
                      {player.realm}
                    </span>
                  </div>
                )}
              </div>

              {player && playerLocationId === selectedLocation.id && (
                <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-2 text-green-400">
                  <Navigation size={16} />
                  <span className="text-sm">你当前正在此地</span>
                </div>
              )}

              {travelResult && (
                <div className="mb-4 p-4 bg-spirit-500/10 border border-spirit-500/30 rounded-lg">
                  <p className="text-sm text-dark-300 mb-1">{travelResult.event}</p>
                  {travelResult.reward && (
                    <p className="text-sm text-gold-400 font-bold">{travelResult.reward}</p>
                  )}
                </div>
              )}

              <button
                onClick={handleTravel}
                disabled={traveling || !session || playerLocationId === selectedLocation.id}
                className={`w-full py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${
                  traveling
                    ? 'bg-dark-700 text-dark-400 cursor-wait'
                    : !session
                    ? 'bg-dark-700 text-dark-500 cursor-not-allowed'
                    : playerLocationId === selectedLocation.id
                    ? 'bg-green-600/30 text-green-400 cursor-default'
                    : 'btn-gold'
                }`}
              >
                {traveling ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    旅途中...
                  </>
                ) : playerLocationId === selectedLocation.id ? (
                  <>
                    <Navigation size={18} />
                    你已在此地
                  </>
                ) : (
                  <>
                    <Footprints size={18} />
                    前往探索
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="card text-center py-12 text-dark-500">
              <MapPin size={48} className="mx-auto mb-4 opacity-50" />
              <p>点击地图上的地点查看详情</p>
            </div>
          )}

          <div className="card">
            <h3 className="font-bold text-dark-200 mb-3 flex items-center gap-2">
              <Compass size={18} className="text-spirit-400" />
              地点列表
            </h3>
            <div className="space-y-1 max-h-[300px] overflow-y-auto scrollbar-thin">
              {LOCATION_TYPES.map((type) => {
                const Icon = locationIcons[type]
                const typeLocations = locations.filter((l) => l.type === type)
                if (typeLocations.length === 0) return null
                return (
                  <div key={type}>
                    <div className="flex items-center gap-2 px-2 py-1 text-xs text-dark-400">
                      <Icon size={12} className={locationColors[type]} />
                      {type}
                    </div>
                    {typeLocations.map((loc) => (
                      <button
                        key={loc.id}
                        onClick={() => setSelectedLocation(loc)}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-sm transition-all ${
                          selectedLocation?.id === loc.id
                            ? 'bg-spirit-600/20 text-spirit-400'
                            : 'text-dark-300 hover:bg-dark-700 hover:text-dark-100'
                        } ${playerLocationId === loc.id ? 'border-l-2 border-blue-500' : ''}`}
                      >
                        <ChevronRight size={14} />
                        {loc.name}
                        {playerLocationId === loc.id && (
                          <span className="text-xs text-blue-400 ml-auto">📍</span>
                        )}
                      </button>
                    ))}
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