import { supabase } from './supabase.js';

export async function loadCloudSave(userId) {
  const { data, error } = await supabase
    .from('game_saves')
    .select('save_data, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;

  return data;
}

export async function writeCloudSave(userId, game) {
  const { _events, ...saveData } = game;

  const { error } = await supabase
    .from('game_saves')
    .upsert({
      user_id: userId,
      save_data: saveData,
      updated_at: new Date().toISOString()
    }, {
      onConflict: 'user_id'
    });

  if (error) throw error;
}
