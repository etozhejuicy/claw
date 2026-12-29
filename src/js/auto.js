// Optional browser entry. Does not import page-specific scripts or styles.
import modal from './class/Modal.js';
import { Dropdown, Tabs } from './index.js';

let tabs;
export function initClaw(root = document) {
    if (!tabs) tabs = new Tabs();
    else tabs.refresh(root);
    const triggers = [
        ...(root.matches?.('.dropdown-trigger') ? [root] : []),
        ...root.querySelectorAll('.dropdown-trigger'),
    ];
    triggers.forEach((trigger) => {
        new Dropdown(trigger, { method: trigger.dataset.dropdownMethod || 'hover' });
    });
    window.tabs = tabs;
    return { modal, tabs };
}

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => initClaw(), { once: true });
    } else {
        initClaw();
    }
}

export { modal, tabs };
