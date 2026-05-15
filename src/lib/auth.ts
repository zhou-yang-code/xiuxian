'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from './supabase'
import type { Session } from '@supabase/supabase-js'
import type { Player, CultivationRealm } from '@/types'
import { REALM_EXP_REQUIREMENTS } from '@/types'

export interface AuthState {
  session: Session | null
  player: Player | null
  loading: boolean
}

let listeners: Set<(state: AuthState) => void> = new Set()
let currentState: AuthState = {
  session: null,
  player: null,
  loading: true,
}

export function useAuth() {
  const [state, setState] = useState<AuthState>(currentState)

  useEffect(() => {
    listeners.add(setState)

    const fetchSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        const { data: player } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
        
        currentState = { session, player, loading: false }
      } else {
        currentState = { session: null, player: null, loading: false }
      }
      
      listeners.forEach(listener => listener({ ...currentState }))
    }

    fetchSession()

    const authListener = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        const { data: player } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
        
        currentState = { session, player, loading: false }
      } else {
        currentState = { session: null, player: null, loading: false }
      }
      
      listeners.forEach(listener => listener({ ...currentState }))
    })

    return () => {
      listeners.delete(setState)
      authListener.data.subscription.unsubscribe()
    }
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    currentState = { session: null, player: null, loading: false }
    listeners.forEach(listener => listener({ ...currentState }))
  }, [])

  return { ...state, signOut }
}

export async function learnSkill(playerId: string, skillId: string, skillPrice: number): Promise<{ success: boolean; message: string }> {
  const { data: player } = await supabase
    .from('profiles')
    .select('spirit_stones')
    .eq('id', playerId)
    .single()

  if (!player) {
    return { success: false, message: '玩家不存在' }
  }

  if (player.spirit_stones < skillPrice) {
    return { success: false, message: '灵石不足' }
  }

  const { error: insertError } = await supabase.from('player_skills').insert({
    player_id: playerId,
    skill_id: skillId,
    level: 1,
  })

  if (insertError) {
    return { success: false, message: insertError.message }
  }

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ spirit_stones: player.spirit_stones - skillPrice })
    .eq('id', playerId)

  if (updateError) {
    return { success: false, message: updateError.message }
  }

  return { success: true, message: '学习成功' }
}

export async function joinSect(playerId: string, sectId: string): Promise<{ success: boolean; message: string }> {
  const { data: player } = await supabase
    .from('profiles')
    .select('sect_id')
    .eq('id', playerId)
    .single()

  if (!player) {
    return { success: false, message: '玩家不存在' }
  }

  if (player.sect_id) {
    return { success: false, message: '你已经加入了一个宗门，请先退出' }
  }

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ sect_id: sectId })
    .eq('id', playerId)

  if (updateError) {
    return { success: false, message: updateError.message }
  }

  const { data: sect } = await supabase.from('sects').select('member_count').eq('id', sectId).single()
  if (sect) {
    await supabase.from('sects').update({ member_count: sect.member_count + 1 }).eq('id', sectId)
  }

  const { data: updated } = await supabase.from('profiles').select('*').eq('id', playerId).single()
  if (updated && currentState.session?.user.id === playerId) {
    currentState = { ...currentState, player: updated }
    listeners.forEach(listener => listener({ ...currentState }))
  }

  return { success: true, message: '加入宗门成功' }
}

export async function leaveSect(playerId: string): Promise<{ success: boolean; message: string }> {
  const { data: player } = await supabase
    .from('profiles')
    .select('sect_id')
    .eq('id', playerId)
    .single()

  if (!player) {
    return { success: false, message: '玩家不存在' }
  }

  if (!player.sect_id) {
    return { success: false, message: '你没有加入任何宗门' }
  }

  const sectId = player.sect_id

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ sect_id: null })
    .eq('id', playerId)

  if (updateError) {
    return { success: false, message: updateError.message }
  }

  const { data: sect } = await supabase.from('sects').select('member_count').eq('id', sectId).single()
  if (sect && sect.member_count > 0) {
    await supabase.from('sects').update({ member_count: sect.member_count - 1 }).eq('id', sectId)
  }

  const { data: updated } = await supabase.from('profiles').select('*').eq('id', playerId).single()
  if (updated && currentState.session?.user.id === playerId) {
    currentState = { ...currentState, player: updated }
    listeners.forEach(listener => listener({ ...currentState }))
  }

  return { success: true, message: '已退出宗门' }
}

export async function travelToLocation(playerId: string, locationId: string, locationName: string): Promise<{ success: boolean; message: string; event?: string; reward?: string }> {
  const { data: player } = await supabase
    .from('profiles')
    .select('location_id, spirit_stones')
    .eq('id', playerId)
    .single()

  if (!player) {
    return { success: false, message: '玩家不存在' }
  }

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ location_id: locationId })
    .eq('id', playerId)

  if (updateError) {
    return { success: false, message: updateError.message }
  }

  const events = [
    { event: '途中遇到一只妖兽，经过一番战斗将其击败！', reward: `获得 ${Math.floor(Math.random() * 50) + 10} 灵石` },
    { event: '发现了一株灵草，小心采集。', reward: `获得 ${Math.floor(Math.random() * 30) + 5} 灵石` },
    { event: '遇到一位前辈，指点你修炼之道。', reward: `获得 ${Math.floor(Math.random() * 80) + 20} 修为` },
    { event: '路上平安无事，顺利到达。', reward: '' },
    { event: '发现了一个隐藏的宝箱！', reward: `获得 ${Math.floor(Math.random() * 100) + 30} 灵石` },
    { event: '遭遇了一群劫匪，成功击退。', reward: `获得 ${Math.floor(Math.random() * 60) + 15} 灵石` },
  ]

  const randomEvent = events[Math.floor(Math.random() * events.length)]
  
  if (randomEvent.reward) {
    const rewardAmount = parseInt(randomEvent.reward.match(/\d+/)?.[0] || '0')
    if (randomEvent.reward.includes('修为')) {
      await supabase.rpc('add_exp', { player_id: playerId, exp_amount: rewardAmount })
    } else {
      await supabase
        .from('profiles')
        .update({ spirit_stones: player.spirit_stones + rewardAmount })
        .eq('id', playerId)
    }
  }

  const { data: updated } = await supabase.from('profiles').select('*').eq('id', playerId).single()
  if (updated && currentState.session?.user.id === playerId) {
    currentState = { ...currentState, player: updated }
    listeners.forEach(listener => listener({ ...currentState }))
  }

  return {
    success: true,
    message: `成功到达${locationName}`,
    event: randomEvent.event,
    reward: randomEvent.reward || undefined,
  }
}

export async function addExp(playerId: string, expAmount: number): Promise<{ success: boolean; message: string }> {
  const { data: player } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', playerId)
    .single()

  if (!player) {
    return { success: false, message: '玩家不存在' }
  }

  const newExp = player.exp + expAmount
  let newRealm = player.realm
  let message = `获得 ${expAmount} 点修为`

  const realmKeys = Object.keys(REALM_EXP_REQUIREMENTS) as CultivationRealm[]
  const currentRealmIdx = realmKeys.indexOf(player.realm)
  
  for (let i = currentRealmIdx; i < realmKeys.length; i++) {
    const realmName = realmKeys[i]
    const required = REALM_EXP_REQUIREMENTS[realmName]
    if (required > 0 && newExp >= required) {
      newRealm = realmKeys[Math.min(i + 1, realmKeys.length - 1)] as CultivationRealm
      message = `✨ 突破！你已晋升至【${newRealm}】！`
    } else {
      break
    }
  }

  const { error: updateError } = await supabase
    .from('profiles')
    .update({
      exp: newExp,
      realm: newRealm,
      hp: 100 + realmKeys.indexOf(newRealm as CultivationRealm) * 50,
      max_hp: 100 + realmKeys.indexOf(newRealm as CultivationRealm) * 50,
      mp: 50 + realmKeys.indexOf(newRealm as CultivationRealm) * 30,
      max_mp: 50 + realmKeys.indexOf(newRealm as CultivationRealm) * 30,
      attack: 10 + realmKeys.indexOf(newRealm as CultivationRealm) * 15,
      defense: 5 + realmKeys.indexOf(newRealm as CultivationRealm) * 10,
    })
    .eq('id', playerId)

  if (updateError) {
    return { success: false, message: updateError.message }
  }

  const { data: updated } = await supabase.from('profiles').select('*').eq('id', playerId).single()
  if (updated && currentState.session?.user.id === playerId) {
    currentState = { ...currentState, player: updated }
    listeners.forEach(listener => listener({ ...currentState }))
  }

  return { success: true, message }
}