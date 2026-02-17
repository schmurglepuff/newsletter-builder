import type { Block, BlockDefinition, BlockType } from '../types/blocks';

const registry = new Map<BlockType, BlockDefinition>();

export function registerBlock<T extends Block>(def: BlockDefinition<T>) {
  registry.set(def.type, def as unknown as BlockDefinition);
}

export function getBlockDef(type: BlockType): BlockDefinition {
  const def = registry.get(type);
  if (!def) throw new Error(`Unknown block type: ${type}`);
  return def;
}

export function getAllBlockDefs(): BlockDefinition[] {
  return Array.from(registry.values());
}
