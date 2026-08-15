import './ui/styles/main.css';
import './ui/styles/components.css';
import './ui/styles/responsive.css';

import { TodoApp } from './app';
import { attachEventHandlers } from './ui/eventHandlers';

const container = document.querySelector<HTMLDivElement>('#app')!;

const app = new TodoApp(container);
attachEventHandlers(container, app);
