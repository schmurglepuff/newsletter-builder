import type { Block } from '../types/blocks';
import { getBlockDef } from '../blocks/registry';

export function exportTeamsHtml(blocks: Block[]): string {
  return blocks
    .map((b) => getBlockDef(b.type).exportTeams(b as never))
    .join('\n');
}
