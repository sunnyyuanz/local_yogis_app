import * as SecureStore from 'expo-secure-store';
import type { Role } from '../types/db';

const KEY = 'localyogi_role';

export async function saveRole(role: Role) {
  await SecureStore.setItemAsync(KEY, role);
}
export async function loadRole(): Promise<Role | null> {
  return (await SecureStore.getItemAsync(KEY)) as Role | null;
}
export async function clearRole() {
  await SecureStore.deleteItemAsync(KEY);
}
