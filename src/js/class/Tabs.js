class Tabs {
    constructor() {
        this.groups = new Map();
        this.containers = new WeakMap();
        this.sequence = 0;
        this.refresh();
    }

    refresh(root = document) {
        const containers = [
            ...(root.matches?.('.tabs-container') ? [root] : []),
            ...root.querySelectorAll('.tabs-container'),
        ];
        containers.forEach((container) => this.initContainer(container));
    }

    initContainer(container) {
        if (this.containers.has(container)) return;
        const own = (selector) => [...container.querySelectorAll(selector)]
            .filter((element) => element.closest('.tabs-container') === container);
        const triggers = own('[data-tab-open]');
        const panels = own('[data-tab-id]');
        if (!triggers.length || !panels.length) return;

        const groupName = container.dataset.tabGroup || triggers[0].dataset.tabGroup
            || panels[0].dataset.tabGroup || this.uniqueId('claw-tabs');
        if (this.groups.has(groupName)) return;

        const panelById = new Map();
        panels.forEach((panel) => {
            const id = panel.dataset.tabId;
            if (id && !panelById.has(id)) panelById.set(id, panel);
        });
        const valid = triggers.filter((trigger) => {
            const paired = panelById.has(trigger.dataset.tabOpen);
            if (!paired) {
                trigger.setAttribute('aria-disabled', 'true');
                trigger.tabIndex = -1;
            }
            return paired;
        });
        if (!valid.length) return;

        const group = {
            container, triggers: valid, panels, panelById, name: groupName,
            scroller: own('.tabs-buttons')[0],
            nav: own('[data-tabs-nav]')[0],
        };
        this.groups.set(groupName, group);
        this.containers.set(container, group);
        if (group.scroller) group.scroller.setAttribute('role', 'tablist');

        valid.forEach((trigger) => {
            const panel = panelById.get(trigger.dataset.tabOpen);
            if (!trigger.id) trigger.id = this.uniqueId('claw-tab');
            if (!panel.id) panel.id = this.uniqueId('claw-panel');
            trigger.setAttribute('role', 'tab');
            trigger.setAttribute('aria-controls', panel.id);
            panel.setAttribute('role', 'tabpanel');
            panel.setAttribute('aria-labelledby', trigger.id);
            panel.tabIndex = 0;
        });

        container.addEventListener('click', (event) => {
            const trigger = event.target.closest?.('[data-tab-open]');
            if (!trigger || !valid.includes(trigger)) return;
            event.preventDefault();
            if (this.enabled(trigger)) this.activateTab(trigger.dataset.tabOpen, groupName);
        });

        container.addEventListener('keydown', (event) => {
            const trigger = event.target.closest?.('[data-tab-open]');
            if (!valid.includes(trigger) || !this.enabled(trigger)) return;
            const enabled = valid.filter((item) => this.enabled(item));
            const index = enabled.indexOf(trigger);
            const vertical = group.scroller?.getAttribute('aria-orientation') === 'vertical';
            const previous = vertical ? 'ArrowUp' : 'ArrowLeft';
            const next = vertical ? 'ArrowDown' : 'ArrowRight';
            let target;
            if (event.key === previous) target = enabled[(index - 1 + enabled.length) % enabled.length];
            if (event.key === next) target = enabled[(index + 1) % enabled.length];
            if (event.key === 'Home') target = enabled[0];
            if (event.key === 'End') target = enabled.at(-1);
            if (!target) return;
            event.preventDefault();
            this.activateTab(target.dataset.tabOpen, groupName);
            target.focus({ preventScroll: true });
        });

        const initial = valid.find((trigger) => this.enabled(trigger) && trigger.classList.contains('active'))
            || valid.find((trigger) => this.enabled(trigger));
        if (initial) this.activateTab(initial.dataset.tabOpen, groupName, false);
        this.initNavigation(group);
    }

    enabled(trigger) {
        return !trigger.matches(':disabled, [aria-disabled="true"]');
    }

    uniqueId(prefix) {
        let id;
        do { id = prefix + '-' + (++this.sequence); } while (document.getElementById(id));
        return id;
    }

    activateTab(tabId, groupName, scroll = true) {
        // Один и тот же data-tab-id допустим в разных независимых контейнерах.
        const group = groupName ? this.groups.get(groupName) : [...this.groups.values()]
            .find((item) => item.panelById.has(tabId));
        const active = group?.triggers.find((trigger) =>
            trigger.dataset.tabOpen === tabId && this.enabled(trigger));
        if (!active) return false;

        group.triggers.forEach((trigger) => {
            const selected = trigger === active;
            trigger.classList.toggle('active', selected);
            trigger.setAttribute('aria-selected', String(selected));
            trigger.tabIndex = selected ? 0 : -1;
        });
        group.panels.forEach((panel) => {
            const selected = panel === group.panelById.get(tabId);
            panel.classList.toggle('active', selected);
            panel.hidden = !selected;
            panel.setAttribute('aria-hidden', String(!selected));
        });
        if (scroll) this.scrollTrigger(group, active);
        group.updateNavigation?.();
        return true;
    }

    scrollTrigger(group, trigger) {
        const scroller = group.scroller;
        if (!scroller || scroller.scrollWidth <= scroller.clientWidth) return;
        const item = trigger.getBoundingClientRect();
        const bounds = scroller.getBoundingClientRect();
        const delta = item.left < bounds.left ? item.left - bounds.left
            : item.right > bounds.right ? item.right - bounds.right : 0;
        if (delta) scroller.scrollBy({ left: delta, behavior: 'instant' });
    }

    initNavigation(group) {
        const { nav, scroller } = group;
        if (!nav || !scroller) return;
        const previous = nav.querySelector('[data-tabs-prev]');
        const next = nav.querySelector('[data-tabs-next]');
        if (!previous || !next) return;
        const move = (direction) => {
            const enabled = group.triggers.filter((trigger) => this.enabled(trigger));
            const index = enabled.findIndex((trigger) => trigger.classList.contains('active'));
            const trigger = enabled[index + direction];
            if (trigger) this.activateTab(trigger.dataset.tabOpen, group.name);
        };
        previous.addEventListener('click', () => move(-1));
        next.addEventListener('click', () => move(1));
        const update = () => {
            const items = group.triggers.filter((trigger) => this.enabled(trigger));
            const index = items.findIndex((trigger) => trigger.classList.contains('active'));
            const overflow = nav.clientWidth > 0 && scroller.scrollWidth > nav.clientWidth + 1;
            previous.hidden = next.hidden = !overflow;
            previous.disabled = !overflow || index <= 0;
            next.disabled = !overflow || index < 0 || index >= items.length - 1;
        };
        group.updateNavigation = update;
        if (typeof ResizeObserver !== 'undefined') {
            group.observer = new ResizeObserver(update);
            group.observer.observe(nav);
            group.triggers.forEach((trigger) => group.observer.observe(trigger));
        }
        update();
    }
}

export { Tabs };
export default Tabs;
