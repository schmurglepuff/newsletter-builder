import './styles/reset.css';
import './styles/layout.css';
import './styles/sidebar.css';
import './styles/blocks.css';
import './styles/properties.css';

// Register all block types
import './blocks/init';

import { el } from './utils/dom';
import { initSidebar } from './ui/sidebar';
import { initCanvas } from './ui/canvas';
import { initProperties } from './ui/properties';
import { initToolbar } from './ui/toolbar';

const app = document.getElementById('app')!;

// Toolbar
const toolbar = el('div', { className: 'toolbar' });
initToolbar(toolbar);
app.append(toolbar);

// Sidebar
const sidebar = el('div', { className: 'sidebar' });
initSidebar(sidebar);
app.append(sidebar);

// Canvas
const canvasWrap = el('div', { className: 'canvas-wrap' });
initCanvas(canvasWrap);
app.append(canvasWrap);

// Properties
const properties = el('div', { className: 'properties' });
initProperties(properties);
app.append(properties);
