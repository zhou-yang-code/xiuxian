export type CultivationRealm =
  | '凡人'
  | '炼气期'
  | '筑基期'
  | '金丹期'
  | '元婴期'
  | '化神期'
  | '合体期'
  | '大乘期'
  | '渡劫期'
  | '真仙'

export const REALMS: CultivationRealm[] = [
  '凡人',
  '炼气期',
  '筑基期',
  '金丹期',
  '元婴期',
  '化神期',
  '合体期',
  '大乘期',
  '渡劫期',
  '真仙',
]

export const REALM_COLORS: Record<CultivationRealm, string> = {
  '凡人': 'text-gray-400',
  '炼气期': 'text-green-400',
  '筑基期': 'text-emerald-400',
  '金丹期': 'text-gold-400',
  '元婴期': 'text-orange-400',
  '化神期': 'text-purple-400',
  '合体期': 'text-blue-400',
  '大乘期': 'text-red-400',
  '渡劫期': 'text-yellow-300',
  '真仙': 'text-cyan-300',
}

export const REALM_BG_COLORS: Record<CultivationRealm, string> = {
  '凡人': 'bg-gray-500/20',
  '炼气期': 'bg-green-500/20',
  '筑基期': 'bg-emerald-500/20',
  '金丹期': 'bg-gold-500/20',
  '元婴期': 'bg-orange-500/20',
  '化神期': 'bg-purple-500/20',
  '合体期': 'bg-blue-500/20',
  '大乘期': 'bg-red-500/20',
  '渡劫期': 'bg-yellow-500/20',
  '真仙': 'bg-cyan-500/20',
}

export const REALM_EXP_REQUIREMENTS: Record<CultivationRealm, number> = {
  '凡人': 0,
  '炼气期': 100,
  '筑基期': 500,
  '金丹期': 2000,
  '元婴期': 8000,
  '合体期': 30000,
  '大乘期': 100000,
  '渡劫期': 500000,
  '真仙': 0,
  '化神期': 15000,
}

export type SkillQuality = '凡品' | '灵品' | '仙品' | '神品'
export type SkillType = '攻击' | '防御' | '身法' | '辅助' | '心法'

export const SKILL_QUALITIES: SkillQuality[] = ['凡品', '灵品', '仙品', '神品']
export const SKILL_TYPES: SkillType[] = ['攻击', '防御', '身法', '辅助', '心法']

export const QUALITY_COLORS: Record<SkillQuality, string> = {
  '凡品': 'text-gray-300',
  '灵品': 'text-green-400',
  '仙品': 'text-purple-400',
  '神品': 'text-gold-400',
}

export type ItemType = '武器' | '防具' | '丹药' | '材料' | '法宝' | '功法书' | '灵石'
export type ItemQuality = '凡品' | '灵品' | '仙品' | '神品'

export const ITEM_TYPES: ItemType[] = ['武器', '防具', '丹药', '材料', '法宝', '功法书', '灵石']
export const ITEM_QUALITIES: ItemQuality[] = ['凡品', '灵品', '仙品', '神品']

export type SectRank = '小门派' | '中等门派' | '大门派' | '顶级宗门' | '圣地'

export const SECT_RANKS: SectRank[] = ['小门派', '中等门派', '大门派', '顶级宗门', '圣地']

export const SECT_RANK_COLORS: Record<SectRank, string> = {
  '小门派': 'text-gray-400',
  '中等门派': 'text-green-400',
  '大门派': 'text-blue-400',
  '顶级宗门': 'text-purple-400',
  '圣地': 'text-gold-400',
}

export type LocationType = '城镇' | '山脉' | '秘境' | '洞府' | '战场' | '禁地'

export const LOCATION_TYPES: LocationType[] = ['城镇', '山脉', '秘境', '洞府', '战场', '禁地']

export interface Player {
  id: string
  username: string
  realm: CultivationRealm
  exp: number
  spirit_stones: number
  hp: number
  max_hp: number
  mp: number
  max_mp: number
  attack: number
  defense: number
  speed: number
  sect_id: string | null
  location_id: string | null
  created_at: string
  updated_at: string
}

export interface Skill {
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

export interface Item {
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
  required_realm: CultivationRealm
  created_at: string
}

export interface PlayerInventory {
  id: string
  player_id: string
  item_id: string
  quantity: number
  equipped: boolean
  item?: Item
}

export interface PlayerSkill {
  id: string
  player_id: string
  skill_id: string
  level: number
  skill?: Skill
}

export interface Sect {
  id: string
  name: string
  description: string
  rank: SectRank
  member_count: number
  leader_id: string | null
  created_at: string
}

export interface Location {
  id: string
  name: string
  description: string
  type: LocationType
  danger_level: number
  min_realm: CultivationRealm
  created_at: string
}

export interface MarketListing {
  id: string
  seller_id: string
  item_id: string
  quantity: number
  price: number
  created_at: string
  item?: Item
  seller?: { username: string }
}

export interface BattleLog {
  id: string
  attacker_id: string
  defender_id: string
  winner_id: string
  logs: string[]
  created_at: string
}