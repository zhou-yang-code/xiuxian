'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { ITEM_TYPES, ITEM_QUALITIES, QUALITY_COLORS, type ItemType, type ItemQuality } from '@/types'
import { Search, Gem, ShoppingCart, Shield, Heart, Zap, Swords, BookOpen } from 'lucide-react'
import type { ComponentType } from 'react'

type IconComponent = ComponentType<{ size?: number; className?: string }>

const itemTypeIcons: Record<ItemType, IconComponent> = {
  '武器': Swords as IconComponent,
  '防具': Shield as IconComponent,
  '丹药': Heart as IconComponent,
  '材料': Gem as IconComponent,
  '法宝': Zap as IconComponent,
  '功法书': BookOpen as IconComponent,
  '灵石': Gem as IconComponent,
}

interface Item {
  id: string
  name: string
  description: string
  type: ItemType
  quality: ItemQuality
  attack_bonus: number
  defense_bonus: number
  hp_bonus: number
  mp_bonus: number
  speed_bonus: number
  price: number
  required_realm: string
  created_at: string
}

export default function ItemsPage() {
  const [activeTab, setActiveTab] = useState<'shop' | 'inventory'>('shop')
  const [typeFilter, setTypeFilter] = useState<ItemType | '全部'>('全部')
  const [qualityFilter, setQualityFilter] = useState<ItemQuality | '全部'>('全部')
  const [search, setSearch] = useState('')
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchItems()
  }, [])

  const fetchItems = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase.from('items').select('*')
      if (error) throw error
      setItems(data as Item[])
    } catch (error) {
      console.error('获取物品数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const filtered = items.filter((item) => {
    if (search && !item.name.includes(search) && !item.description.includes(search)) return false
    if (typeFilter !== '全部' && item.type !== typeFilter) return false
    if (qualityFilter !== '全部' && item.quality !== qualityFilter) return false
    return true
  })

  const inventoryItems = [
    { id: '1', name: '铁剑', quantity: 1, quality: '凡品' as ItemQuality },
    { id: '2', name: '布衣', quantity: 1, quality: '凡品' as ItemQuality },
    { id: '3', name: '回灵丹', quantity: 5, quality: '凡品' as ItemQuality },
    { id: '4', name: '上品灵石', quantity: 50, quality: '灵品' as ItemQuality },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">
        <span className="glow-text">仙市</span>
      </h1>
      <p className="text-dark-400 mb-8">购买物品，提升实力</p>

      <div className="flex mb-6 bg-dark-700 rounded-lg p-1 inline-flex">
        <button
          onClick={() => setActiveTab('shop')}
          className={`flex items-center gap-2 px-6 py-2 rounded-md text-sm font-medium transition-all ${
            activeTab === 'shop' ? 'bg-spirit-600 text-white' : 'text-dark-400 hover:text-dark-200'
          }`}
        >
          <ShoppingCart size={18} />
          商店
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex items-center gap-2 px-6 py-2 rounded-md text-sm font-medium transition-all ${
            activeTab === 'inventory' ? 'bg-spirit-600 text-white' : 'text-dark-400 hover:text-dark-200'
          }`}
        >
          <Gem size={18} />
          背包
        </button>
      </div>

      {activeTab === 'shop' && (
        <>
          <div className="card mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="搜索物品名称..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-field w-full"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                {ITEM_TYPES.map((type) => (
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
              {ITEM_QUALITIES.map((quality) => (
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
              {filtered.map((item) => {
                const Icon = itemTypeIcons[item.type]
                return (
                  <div key={item.id} className="card-hover group">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-xl bg-dark-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Icon size={28} className={QUALITY_COLORS[item.quality]} />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-dark-100">{item.name}</h3>
                          <span className={`text-sm ${QUALITY_COLORS[item.quality]}`}>{item.quality}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-dark-400 mb-4 line-clamp-2">{item.description}</p>
                    <div className="grid grid-cols-2 gap-2 text-sm text-dark-400 mb-4">
                      {item.attack_bonus > 0 && (
                        <div className="flex items-center gap-2">
                          <Swords size={14} className="text-red-400" />
                          <span>+{item.attack_bonus} 攻击</span>
                        </div>
                      )}
                      {item.defense_bonus > 0 && (
                        <div className="flex items-center gap-2">
                          <Shield size={14} className="text-blue-400" />
                          <span>+{item.defense_bonus} 防御</span>
                        </div>
                      )}
                      {item.hp_bonus > 0 && (
                        <div className="flex items-center gap-2">
                          <Heart size={14} className="text-green-400" />
                          <span>+{item.hp_bonus} 生命</span>
                        </div>
                      )}
                      {item.mp_bonus > 0 && (
                        <div className="flex items-center gap-2">
                          <Zap size={14} className="text-yellow-400" />
                          <span>+{item.mp_bonus} 法力</span>
                        </div>
                      )}
                      {item.speed_bonus !== 0 && (
                        <div className="flex items-center gap-2">
                          <Zap size={14} className="text-green-400" />
                          <span>{item.speed_bonus > 0 ? '+' : ''}{item.speed_bonus} 速度</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-700">
                      <span className="text-sm text-dark-500">需求: {item.required_realm}</span>
                      <span className="text-gold-400 font-bold">{item.price.toLocaleString()} 灵石</span>
                    </div>
                    <button className="w-full mt-4 btn-primary text-sm">购买</button>
                  </div>
                )
              })}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="text-center py-16 text-dark-500">
              <ShoppingCart size={48} className="mx-auto mb-4 opacity-50" />
              <p>没有找到匹配的物品</p>
            </div>
          )}
        </>
      )}

      {activeTab === 'inventory' && (
        <div className="card">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {inventoryItems.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-4 bg-dark-700 rounded-lg">
                <div className="w-12 h-12 rounded-lg bg-dark-600 flex items-center justify-center">
                  <Gem size={24} className={QUALITY_COLORS[item.quality]} />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-dark-100">{item.name}</h4>
                  <span className={`text-sm ${QUALITY_COLORS[item.quality]}`}>{item.quality}</span>
                </div>
                <span className="text-dark-400">x{item.quantity}</span>
                <button className="px-4 py-2 rounded-lg bg-dark-600 text-dark-300 hover:text-dark-100 text-sm transition-colors">
                  使用
                </button>
              </div>
            ))}
          </div>
          {inventoryItems.length === 0 && (
            <div className="text-center py-16 text-dark-500">
              <Gem size={48} className="mx-auto mb-4 opacity-50" />
              <p>背包是空的</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
