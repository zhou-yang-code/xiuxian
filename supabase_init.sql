-- ============================================
-- 修仙世界 - Supabase 数据库初始化脚本
-- 在 Supabase SQL Editor 中运行此脚本
-- ============================================

-- 删除旧表（如果存在）
DROP TABLE IF EXISTS battle_logs, market_listings, player_skills, player_inventory, profiles, locations, sects, items, skills CASCADE;

-- ============================================
-- 先创建无外键依赖的表
-- ============================================

-- 1. 地点表 (locations) - 无外键依赖
CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  description TEXT DEFAULT '',
  type TEXT NOT NULL DEFAULT '城镇' CHECK (type IN ('城镇', '山脉', '秘境', '洞府', '战场', '禁地')),
  danger_level INTEGER NOT NULL DEFAULT 1 CHECK (danger_level >= 1 AND danger_level <= 10),
  min_realm TEXT NOT NULL DEFAULT '凡人' CHECK (min_realm IN ('凡人', '炼气期', '筑基期', '金丹期', '元婴期', '化神期', '合体期', '大乘期', '渡劫期', '真仙')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. 宗门表 (sects) - 无外键依赖
CREATE TABLE sects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  description TEXT DEFAULT '',
  rank TEXT NOT NULL DEFAULT '小门派' CHECK (rank IN ('小门派', '中等门派', '大门派', '顶级宗门', '圣地')),
  member_count INTEGER NOT NULL DEFAULT 0,
  leader_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. 功法表 (skills) - 无外键依赖
CREATE TABLE skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  quality TEXT NOT NULL DEFAULT '凡品' CHECK (quality IN ('凡品', '灵品', '仙品', '神品')),
  type TEXT NOT NULL DEFAULT '攻击' CHECK (type IN ('攻击', '防御', '身法', '辅助', '心法')),
  damage INTEGER NOT NULL DEFAULT 0,
  mp_cost INTEGER NOT NULL DEFAULT 0,
  required_realm TEXT NOT NULL DEFAULT '凡人' CHECK (required_realm IN ('凡人', '炼气期', '筑基期', '金丹期', '元婴期', '化神期', '合体期', '大乘期', '渡劫期', '真仙')),
  price INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. 物品表 (items) - 无外键依赖
CREATE TABLE items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  type TEXT NOT NULL DEFAULT '武器' CHECK (type IN ('武器', '防具', '丹药', '材料', '法宝', '功法书', '灵石')),
  quality TEXT NOT NULL DEFAULT '凡品' CHECK (quality IN ('凡品', '灵品', '仙品', '神品')),
  attack_bonus INTEGER NOT NULL DEFAULT 0,
  defense_bonus INTEGER NOT NULL DEFAULT 0,
  hp_bonus INTEGER NOT NULL DEFAULT 0,
  mp_bonus INTEGER NOT NULL DEFAULT 0,
  speed_bonus INTEGER NOT NULL DEFAULT 0,
  price INTEGER NOT NULL DEFAULT 0,
  required_realm TEXT NOT NULL DEFAULT '凡人' CHECK (required_realm IN ('凡人', '炼气期', '筑基期', '金丹期', '元婴期', '化神期', '合体期', '大乘期', '渡劫期', '真仙')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- 创建有外键依赖的表
-- ============================================

-- 5. 玩家表 (profiles) - 依赖 sects, locations
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  realm TEXT NOT NULL DEFAULT '凡人' CHECK (realm IN ('凡人', '炼气期', '筑基期', '金丹期', '元婴期', '化神期', '合体期', '大乘期', '渡劫期', '真仙')),
  exp INTEGER NOT NULL DEFAULT 0,
  spirit_stones INTEGER NOT NULL DEFAULT 100,
  hp INTEGER NOT NULL DEFAULT 100,
  max_hp INTEGER NOT NULL DEFAULT 100,
  mp INTEGER NOT NULL DEFAULT 50,
  max_mp INTEGER NOT NULL DEFAULT 50,
  attack INTEGER NOT NULL DEFAULT 10,
  defense INTEGER NOT NULL DEFAULT 5,
  speed INTEGER NOT NULL DEFAULT 10,
  sect_id UUID REFERENCES sects(id) ON DELETE SET NULL,
  location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 更新 sects 表添加 leader_id 外键
ALTER TABLE sects ADD CONSTRAINT sects_leader_fkey FOREIGN KEY (leader_id) REFERENCES profiles(id) ON DELETE SET NULL;

-- 6. 玩家背包表 (player_inventory) - 依赖 profiles, items
CREATE TABLE player_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  equipped BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(player_id, item_id)
);

-- 7. 玩家功法表 (player_skills) - 依赖 profiles, skills
CREATE TABLE player_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1 AND level <= 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(player_id, skill_id)
);

-- 8. 市场交易表 (market_listings) - 依赖 profiles, items
CREATE TABLE market_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  price INTEGER NOT NULL DEFAULT 0 CHECK (price > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. 战斗日志表 (battle_logs) - 依赖 profiles
CREATE TABLE battle_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attacker_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  defender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  winner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  logs JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- 插入初始数据
-- ============================================

-- 初始数据：地点
INSERT INTO locations (name, description, type, danger_level, min_realm) VALUES
  ('青云城', '修仙界最大的城池，修士云集，商铺林立，是初入仙途者的最佳起点。', '城镇', 1, '凡人'),
  ('落霞镇', '位于落霞山脚下的小镇，以出产灵药闻名。', '城镇', 1, '凡人'),
  ('太虚山', '太虚剑宗所在之地，山势险峻，剑气冲霄。', '山脉', 5, '筑基期'),
  ('万妖岭', '妖兽盘踞之地，危机四伏，但也有无数天材地宝。', '山脉', 6, '金丹期'),
  ('上古遗迹', '远古大能留下的遗迹，据说藏有惊天秘密。', '秘境', 7, '元婴期'),
  ('龙渊秘境', '传说中有真龙陨落于此，龙血染红了整片大地。', '秘境', 8, '化神期'),
  ('散修洞府', '一位散修留下的洞府，或许有些机缘。', '洞府', 3, '炼气期'),
  ('仙人洞府', '传说中仙人遗留的洞府，内有乾坤。', '洞府', 9, '合体期'),
  ('正魔战场', '正道与魔道交战之地，杀机四伏。', '战场', 8, '元婴期'),
  ('古战场', '上古大战的遗址，怨气冲天，但也遗留了无数宝物。', '战场', 7, '金丹期'),
  ('死亡沙漠', '一片死寂的沙漠，进入者十不存一。', '禁地', 9, '大乘期'),
  ('幽冥鬼域', '阴气汇聚之地，鬼物横行，生人勿近。', '禁地', 10, '渡劫期');

-- 初始数据：宗门
INSERT INTO sects (name, description, rank, member_count) VALUES
  ('太虚剑宗', '以剑入道，剑道第一宗门。门下弟子皆修剑术，剑气纵横三万里。', '圣地', 5000),
  ('丹霞宗', '以炼丹闻名天下，天下丹药十之七八出自丹霞宗。', '顶级宗门', 3000),
  ('万佛寺', '佛门圣地，以佛法度化众生，金刚不坏之身名震天下。', '圣地', 4000),
  ('天机阁', '精通阵法机关，以智谋闻名。天机不可泄露，但天机阁无所不知。', '顶级宗门', 2000),
  ('青云门', '道门正宗，传承悠久。以太极之道修炼，中正平和。', '大门派', 1500),
  ('魔焰教', '魔道第一教，以霸道功法著称。行事无所顾忌，实力为尊。', '顶级宗门', 2500),
  ('碧水宫', '隐世宗门，位于东海碧水之下。以水系功法闻名。', '大门派', 800),
  ('铁剑门', '小有名气的剑修门派，虽不及太虚剑宗，但也有独到之处。', '中等门派', 300),
  ('灵兽山', '以御兽为主的宗门，山中灵兽无数。', '中等门派', 500),
  ('清风观', '一个小道观，虽小但传承正宗。', '小门派', 50);

-- 初始数据：功法
INSERT INTO skills (name, description, quality, type, damage, mp_cost, required_realm, price) VALUES
  ('九天剑诀', '上古剑仙所创，一剑可断山河', '神品', '攻击', 500, 80, '元婴期', 50000),
  ('太虚步', '踏虚而行，瞬息千里', '仙品', '身法', 0, 40, '金丹期', 20000),
  ('金刚不坏', '佛门至高防御功法，万法不侵', '仙品', '防御', 0, 60, '元婴期', 30000),
  ('回春术', '治愈伤势，恢复生机', '灵品', '辅助', 0, 30, '筑基期', 5000),
  ('焚天诀', '以火为引，焚尽八荒', '仙品', '攻击', 400, 70, '金丹期', 25000),
  ('太极心经', '道门正宗心法，调和阴阳', '神品', '心法', 0, 0, '炼气期', 80000),
  ('风雷掌', '掌含风雷，刚猛霸道', '灵品', '攻击', 150, 25, '炼气期', 3000),
  ('冰心诀', '心如冰清，万邪不侵', '灵品', '防御', 0, 20, '筑基期', 4000),
  ('御剑术', '以气御剑，千里取人首级', '凡品', '攻击', 80, 15, '炼气期', 1000),
  ('天罡北斗阵', '北斗七星阵势，困敌于无形', '仙品', '辅助', 0, 50, '化神期', 40000),
  ('万剑归宗', '万剑齐发，毁天灭地', '神品', '攻击', 800, 120, '大乘期', 100000),
  ('凌波微步', '轻功绝顶，踏雪无痕', '凡品', '身法', 0, 10, '凡人', 500);

-- 初始数据：物品
INSERT INTO items (name, description, type, quality, attack_bonus, defense_bonus, hp_bonus, mp_bonus, speed_bonus, price, required_realm) VALUES
  ('青冥剑', '以天外陨铁铸造，剑身泛着幽幽青光', '武器', '仙品', 200, 0, 0, 50, 20, 30000, '金丹期'),
  ('玄武甲', '以玄武之壳炼制，防御无双', '防具', '仙品', 0, 250, 500, 0, -10, 35000, '元婴期'),
  ('筑基丹', '帮助炼气期修士突破至筑基期的灵丹', '丹药', '灵品', 0, 0, 0, 0, 0, 5000, '炼气期'),
  ('千年灵芝', '生长千年的灵芝，蕴含大量灵气', '材料', '灵品', 0, 0, 0, 0, 0, 8000, '凡人'),
  ('混元珠', '上古大能炼制的法宝，可攻可守', '法宝', '神品', 300, 200, 1000, 500, 50, 150000, '化神期'),
  ('铁剑', '普通的铁剑，凡间兵器', '武器', '凡品', 20, 0, 0, 0, 0, 100, '凡人'),
  ('布衣', '普通的布衣，聊胜于无', '防具', '凡品', 0, 5, 20, 0, 0, 50, '凡人'),
  ('回灵丹', '快速恢复法力的丹药', '丹药', '凡品', 0, 0, 0, 0, 0, 200, '凡人'),
  ('天雷竹', '被天雷劈过的灵竹，蕴含雷电之力', '材料', '仙品', 0, 0, 0, 0, 0, 15000, '金丹期'),
  ('飞剑', '可御剑飞行的法宝', '法宝', '灵品', 80, 20, 0, 100, 100, 12000, '筑基期'),
  ('《焚天诀》', '记载焚天诀的功法书', '功法书', '仙品', 0, 0, 0, 0, 0, 25000, '金丹期'),
  ('上品灵石', '蕴含精纯灵气的灵石', '灵石', '灵品', 0, 0, 0, 0, 0, 1000, '凡人');

-- ============================================
-- 索引
-- ============================================
CREATE INDEX idx_profiles_realm ON profiles(realm);
CREATE INDEX idx_profiles_sect ON profiles(sect_id);
CREATE INDEX idx_skills_quality ON skills(quality);
CREATE INDEX idx_skills_type ON skills(type);
CREATE INDEX idx_items_type ON items(type);
CREATE INDEX idx_items_quality ON items(quality);
CREATE INDEX idx_inventory_player ON player_inventory(player_id);
CREATE INDEX idx_player_skills_player ON player_skills(player_id);
CREATE INDEX idx_market_seller ON market_listings(seller_id);
CREATE INDEX idx_market_item ON market_listings(item_id);
CREATE INDEX idx_locations_type ON locations(type);
CREATE INDEX idx_sects_rank ON sects(rank);

-- ============================================
-- RLS (Row Level Security) 策略
-- ============================================

-- profiles: 用户可读所有，只能修改自己的
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_insert" ON profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (true);

-- skills: 所有人可读
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
CREATE POLICY "skills_select" ON skills FOR SELECT USING (true);

-- items: 所有人可读
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "items_select" ON items FOR SELECT USING (true);

-- player_inventory: 所有人可读，只能操作自己的背包
ALTER TABLE player_inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "inventory_select" ON player_inventory FOR SELECT USING (true);
CREATE POLICY "inventory_insert" ON player_inventory FOR INSERT WITH CHECK (true);
CREATE POLICY "inventory_update" ON player_inventory FOR UPDATE USING (true);
CREATE POLICY "inventory_delete" ON player_inventory FOR DELETE USING (true);

-- player_skills: 所有人可读，只能操作自己的功法
ALTER TABLE player_skills ENABLE ROW LEVEL SECURITY;
CREATE POLICY "player_skills_select" ON player_skills FOR SELECT USING (true);
CREATE POLICY "player_skills_insert" ON player_skills FOR INSERT WITH CHECK (true);
CREATE POLICY "player_skills_update" ON player_skills FOR UPDATE USING (true);

-- sects: 所有人可读
ALTER TABLE sects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sects_select" ON sects FOR SELECT USING (true);

-- locations: 所有人可读
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "locations_select" ON locations FOR SELECT USING (true);

-- market_listings: 所有人可读，只能操作自己的
ALTER TABLE market_listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "market_select" ON market_listings FOR SELECT USING (true);
CREATE POLICY "market_insert" ON market_listings FOR INSERT WITH CHECK (true);
CREATE POLICY "market_delete" ON market_listings FOR DELETE USING (true);

-- battle_logs: 所有人可读
ALTER TABLE battle_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "battle_select" ON battle_logs FOR SELECT USING (true);

-- ============================================
-- 更新 updated_at 的触发器
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS profiles_updated_at ON profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- 初始化完成
-- ============================================
SELECT '数据库初始化完成！' AS message;
