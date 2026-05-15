import Link from 'next/link'
import { Sword, BookOpen, Map, Store, Users, Sparkles, TrendingUp, Shield, Zap } from 'lucide-react'

const features = [
  {
    icon: BookOpen,
    title: '修炼突破',
    desc: '从凡人到真仙，历经九重境界，每一步都是逆天而行',
    href: '/cultivation',
    color: 'text-spirit-400',
    bgColor: 'bg-spirit-500/10',
  },
  {
    icon: Sword,
    title: '万千功法',
    desc: '攻击、防御、身法、心法，万千功法任你修炼',
    href: '/skills',
    color: 'text-gold-400',
    bgColor: 'bg-gold-500/10',
  },
  {
    icon: Store,
    title: '仙市交易',
    desc: '法宝、丹药、材料，在仙市中自由交易',
    href: '/items',
    color: 'text-jade-400',
    bgColor: 'bg-jade-500/10',
  },
  {
    icon: Users,
    title: '宗门林立',
    desc: '加入宗门，与同道中人一起修炼，争夺资源',
    href: '/sects',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
  },
  {
    icon: Map,
    title: '浩瀚世界',
    desc: '探索广袤的修仙世界，城镇、山脉、秘境、禁地',
    href: '/map',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/10',
  },
  {
    icon: Sparkles,
    title: '机缘奇遇',
    desc: '探索秘境，获取上古传承，一步登天',
    href: '/map',
    color: 'text-pink-400',
    bgColor: 'bg-pink-500/10',
  },
]

const realms = [
  { name: '凡人', desc: '凡人之躯，初入仙途', color: 'from-gray-500 to-gray-400' },
  { name: '炼气期', desc: '引气入体，淬炼肉身', color: 'from-green-600 to-green-400' },
  { name: '筑基期', desc: '筑就道基，脱胎换骨', color: 'from-emerald-600 to-emerald-400' },
  { name: '金丹期', desc: '凝结金丹，寿元大增', color: 'from-yellow-600 to-gold-400' },
  { name: '元婴期', desc: '金丹化婴，神通初显', color: 'from-orange-600 to-orange-400' },
  { name: '化神期', desc: '元婴化神，天人合一', color: 'from-purple-600 to-purple-400' },
  { name: '合体期', desc: '神与体合，法力无边', color: 'from-blue-600 to-blue-400' },
  { name: '大乘期', desc: '大道将成，只差一步', color: 'from-red-600 to-red-400' },
  { name: '渡劫期', desc: '天劫降临，九死一生', color: 'from-yellow-500 to-yellow-300' },
  { name: '真仙', desc: '渡过天劫，飞升成仙', color: 'from-cyan-500 to-cyan-300' },
]

const stats = [
  { icon: Users, label: '修仙者', value: '10,000+' },
  { icon: Sword, label: '功法', value: '500+' },
  { icon: Store, label: '法宝', value: '1,000+' },
  { icon: Map, label: '地域', value: '50+' },
]

export default function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-spirit-900/50 via-dark-900 to-dark-900" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-spirit-700/20 via-transparent to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-32 text-center">
          <h1 className="text-4xl md:text-7xl font-bold mb-6">
            <span className="glow-text">踏入修仙世界</span>
          </h1>
          <p className="text-lg md:text-xl text-dark-300 max-w-2xl mx-auto mb-8">
            从凡人到真仙，历经九重境界，修炼万千功法，探索浩瀚世界。
            在这片充满机缘与危险的土地上，书写属于你的修仙传奇。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/login" className="btn-gold text-lg px-8 py-3">
              开始修仙之旅
            </Link>
            <Link href="/map" className="btn-primary text-lg px-8 py-3">
              探索世界
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="card text-center">
              <stat.icon size={28} className="mx-auto mb-2 text-spirit-400" />
              <div className="text-2xl font-bold text-gold-400">{stat.value}</div>
              <div className="text-sm text-dark-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-4">
          <span className="glow-text">修仙之路</span>
        </h2>
        <p className="text-center text-dark-400 mb-12">九重境界，步步登天</p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {realms.map((realm, i) => (
            <div key={realm.name} className="card-hover text-center group">
              <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${realm.color} mx-auto mb-3 flex items-center justify-center text-white font-bold text-sm`}>
                {i + 1}
              </div>
              <h3 className="font-bold text-dark-100 mb-1">{realm.name}</h3>
              <p className="text-xs text-dark-400">{realm.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-4">
          <span className="glow-text">游戏特色</span>
        </h2>
        <p className="text-center text-dark-400 mb-12">丰富的修仙体验，等你来探索</p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <Link key={feature.title} href={feature.href} className="card-hover group">
              <div className={`w-14 h-14 rounded-xl ${feature.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <feature.icon size={28} className={feature.color} />
              </div>
              <h3 className="text-xl font-bold mb-2 text-dark-100">{feature.title}</h3>
              <p className="text-dark-400 text-sm">{feature.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="card bg-gradient-to-r from-spirit-900/30 to-dark-800 border-spirit-700/30 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            <span className="glow-text">准备好开始你的修仙之旅了吗？</span>
          </h2>
          <p className="text-dark-300 mb-6 max-w-lg mx-auto">
            加入修仙世界，与万千道友一起修炼、战斗、探索，成就无上大道！
          </p>
          <Link href="/login" className="btn-gold text-lg px-10 py-3 inline-block">
            立即加入
          </Link>
        </div>
      </section>

      <footer className="border-t border-dark-700 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-8 text-center text-dark-500 text-sm">
          <p>修仙世界 © 2026 - 逆天改命，我命由我不由天</p>
        </div>
      </footer>
    </div>
  )
}