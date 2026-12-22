import { FACTIONS, getUnitDef } from '@/data';
import type { HeroDef, RoleId } from '@/domain/types';

/**
 * Điểm duy nhất ánh xạ id sang hình ảnh.
 * Thay ảnh: đặt tệp WebP cùng tên id vào characters/ hoặc portraits/.
 */
const glob = <T extends Record<string, string>>(files: T) =>
  Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop()?.replace('.webp', '') ?? path, url]));

const characters = glob(import.meta.glob<string>('./characters/*.webp', { eager: true, query: '?url', import: 'default' }));
const portraits = glob(import.meta.glob<string>('./portraits/*.webp', { eager: true, query: '?url', import: 'default' }));
const backgrounds = glob(import.meta.glob<string>('./backgrounds/*.webp', { eager: true, query: '?url', import: 'default' }));

const WEAPONS: Record<RoleId, string> = {
  guardian: '<path d="M206 250q44-20 70 0v66q-8 40-35 54-27-14-35-54z" fill="#CDA65F" stroke="#F3C875" stroke-width="5"/>',
  striker: '<path d="M196 330 286 170l10 8-84 164z" fill="#DDE8FF"/><path d="m190 322 34 22" stroke="#CDA65F" stroke-width="9"/>',
  mage: '<path d="M236 480V170" stroke="#CDA65F" stroke-width="8"/><circle cx="236" cy="148" r="26" fill="none" stroke="#F3C875" stroke-width="6"/><circle cx="236" cy="148" r="10" fill="#fff"/>',
  support: '<path d="m150 170 120 52" stroke="#CDA65F" stroke-width="11" stroke-linecap="round"/>',
  controller: '<path d="M210 290q10-90 90-100-6 84-90 100z" fill="#2B1F4A" stroke="#F3C875" stroke-width="4"/>',
  healer: '<path d="M236 480V190" stroke="#CDA65F" stroke-width="8"/><path d="M236 186q-46-14-34-50 20 4 34 24 14-20 34-24 12 36-34 50z" fill="#F6F0E5"/>',
};

/** Hình SVG dự phòng: bóng dáng theo vai trò, sắc phục theo phe, chi tiết tóc theo tên. */
export function getFallbackArt(def: HeroDef, portrait = false): string {
  const color = FACTIONS[def.faction].color;
  const seed = [...def.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const hair = ['#1B2036', '#E6EAF4', '#7A2E35', '#2F3E72', '#4A3560'][seed % 5] ?? '#1B2036';
  const sweep = 30 + (seed % 60);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${portrait ? 200 : 320}" height="${portrait ? 200 : 520}" viewBox="${portrait ? '60 30 200 200' : '0 0 320 520'}">
<path d="M130 80Q${90 - sweep / 2} 190 ${60 - sweep / 3} ${280 + sweep}l60-50 40-120z" fill="${hair}"/>
<path d="M118 172q42-22 84 0l58 306q-100 40-200 0z" fill="#22355C" stroke="#CDA65F" stroke-width="4"/>
<path d="m136 170 24 60 24-60 34 312q-58 16-116 0z" fill="${color}" opacity=".85"/>
<path d="M112 184 48 330l40 16 52-108zM208 184l44 96-32 26-40-70z" fill="${color}"/>
<path d="M116 262h88v18h-88z" fill="#CDA65F"/>
<ellipse cx="160" cy="112" rx="34" ry="42" fill="#F3D9C4"/>
<path d="M122 118q-4-62 40-62 42 0 36 58-12-30-30-36-24 20-46 40z" fill="${hair}"/>
<path d="m146 50 14-22 14 22z" fill="#F3C875"/>${WEAPONS[def.role]}</svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

export const getCharacterArt = (id: string): string => characters[id] ?? getFallbackArt(getUnitDef(id));
export const getPortrait = (id: string): string => portraits[id] ?? getFallbackArt(getUnitDef(id), true);
export const getBackground = (id: 'battle-valley' | 'sect-hall'): string => backgrounds[id] ?? '';
