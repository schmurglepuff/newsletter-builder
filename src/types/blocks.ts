export type Alignment = 'left' | 'center' | 'right';
export type ColumnLayout = '50-50' | '60-40' | '40-60' | '33-33-33' | '25-50-25' | '50-25-25' | '25-25-50';

export interface HeaderBlock {
  id: string;
  type: 'header';
  tag: 'h1' | 'h2';
  text: string;
  color: string;
  alignment: Alignment;
  fontSize: number;
}

export interface TextBlock {
  id: string;
  type: 'text';
  html: string;
  color: string;
  fontSize: number;
  alignment: Alignment;
}

export interface ImageBlock {
  id: string;
  type: 'image';
  src: string;
  alt: string;
  width: number;
  alignment: Alignment;
  cropHeight: number; // 0 = auto (no crop)
  objectPositionX: number; // 0-100%
  objectPositionY: number; // 0-100%
}

export interface ButtonBlock {
  id: string;
  type: 'button';
  text: string;
  url: string;
  bgColor: string;
  textColor: string;
  borderRadius: number;
  alignment: Alignment;
}

export interface DividerBlock {
  id: string;
  type: 'divider';
  color: string;
  thickness: number;
  width: number;
}

export interface ColumnsBlock {
  id: string;
  type: 'columns';
  layout: ColumnLayout;
  left: Block[];
  center: Block[];
  right: Block[];
}

export interface SpacerBlock {
  id: string;
  type: 'spacer';
  height: number;
}

export interface FooterBlock {
  id: string;
  type: 'footer';
  html: string;
  color: string;
  fontSize: number;
  alignment: Alignment;
}

export type SocialPlatform = 'facebook' | 'twitter' | 'linkedin' | 'instagram' | 'youtube';

export interface SocialBlock {
  id: string;
  type: 'social';
  platforms: { platform: SocialPlatform; url: string }[];
  iconSize: number;
  alignment: Alignment;
}

export type Block =
  | HeaderBlock
  | TextBlock
  | ImageBlock
  | ButtonBlock
  | DividerBlock
  | ColumnsBlock
  | SpacerBlock
  | FooterBlock
  | SocialBlock;

export type BlockType = Block['type'];

export interface BlockDefinition<T extends Block = Block> {
  type: T['type'];
  label: string;
  icon: string;
  defaultData: () => T;
  renderCanvas: (block: T) => HTMLElement;
  renderProperties: (block: T, onChange: (updated: Partial<T>) => void) => HTMLElement;
  exportOutlook: (block: T) => string;
  exportTeams: (block: T) => string;
}
