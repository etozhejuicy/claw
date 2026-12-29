class Modal {
    constructor() {
        this.defaultDescriptions = new WeakMap();
        this.returnFocus = new WeakMap();
        this.sheetHandles = new WeakSet();
        this.sequence = 0;
        this.resetState();
        this.events();

        document.querySelectorAll('.modal').forEach((modal) => this.prepare(modal));
    }

    // Состояние совместимости со старым API; настройки кнопок передаются отдельно.
    resetState() {
        this.title = '';
        this.description = null;
        this.content = '';
        this.selector = '';
    }

    resolve(modal) {
        if (typeof modal === 'string') {
            // Сравнение значения без интерполяции в CSS-селектор.
            return [...document.querySelectorAll('.modal[data-modal-id]')]
                .find((element) => element.dataset.modalId === modal) || null;
        }
        return modal instanceof Element && modal.matches('.modal') ? modal : null;
    }

    prepare(modal) {
        const opened = modal.classList.contains('show');
        modal.setAttribute('role', 'dialog');
        if (!modal.hasAttribute('tabindex')) modal.tabIndex = -1;
        modal.inert = !opened;
        modal.setAttribute('aria-hidden', String(!opened));
        if (opened) modal.setAttribute('aria-modal', 'true');
        else modal.removeAttribute('aria-modal');
        modal.querySelectorAll('button[data-modal-close]').forEach((button) => {
            if (!button.hasAttribute('type')) button.type = 'button';
            if (!button.hasAttribute('aria-label') && !button.textContent.trim()) {
                button.setAttribute('aria-label', 'Закрыть окно');
            }
        });
        this.syncLabels(modal);
    }

    syncLabels(modal) {
        const title = modal.querySelector('.modal-title');
        const description = modal.querySelector('.modal-description');
        for (const [element, attribute] of [[title, 'aria-labelledby'], [description, 'aria-describedby']]) {
            if (element?.textContent.trim()) {
                if (!element.id) {
                    let id;
                    do { id = `claw-modal-label-${++this.sequence}`; }
                    while (document.getElementById(id));
                    element.id = id;
                }
                modal.setAttribute(attribute, element.id);
            } else if (element && modal.getAttribute(attribute) === element.id) {
                modal.removeAttribute(attribute);
            }
        }
        if (!modal.hasAttribute('aria-labelledby') && !modal.hasAttribute('aria-label')) {
            modal.setAttribute('aria-label', 'Модальное окно');
        }
    }

    readOptions(trigger) {
        const { modalTitle, modalDescription, modalContent, modalClass } = trigger.dataset;
        return { title: modalTitle, description: modalDescription, content: modalContent, className: modalClass };
    }

    events() {
        // Делегирование: работает и для элементов, добавленных после инициализации.
        document.addEventListener('click', (event) => {
            if (event.defaultPrevented) return;
            const closeButton = event.target.closest?.('[data-modal-close]');
            if (closeButton) {
                const modal = closeButton.closest('.modal');
                if (modal) {
                    event.preventDefault();
                    this.close(modal);
                    return;
                }
            }

            const trigger = event.target.closest?.('[data-modal-open], [data-modal-generate]');
            if (trigger) {
                event.preventDefault();
                if (trigger.hasAttribute('data-modal-generate')) {
                    this.generate(trigger);
                } else {
                    this.open(trigger.dataset.modalOpen, undefined, this.readOptions(trigger), trigger);
                }
                return;
            }

            // Закрываем только окно, по фону которого кликнули.
            if (event.target.matches?.('.modal.show')) this.close(event.target);
        });

        document.addEventListener('keydown', (event) => {
            if (event.defaultPrevented || document.documentElement.classList.contains('glightbox-open') ||
                document.body?.classList.contains('glightbox-open')) return;
            const modal = document.querySelector('.modal.show');
            if (!modal) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                this.close(modal);
            } else if (event.key === 'Tab') {
                this.trapFocus(event, modal);
            }
        });
    }

    // Единственный шаблон для create() и generate(), на основе исходного Claw.
    template() {
        return `
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <div class="modal-title"></div>
                        <button class="btn-outline-white btn-close aspected" type="button" aria-label="Закрыть окно" data-modal-close>
                            <svg fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                                <use xlink:href="${(import.meta.env?.BASE_URL || '/') + 'sprite.svg#icon-cross'}"></use>
                            </svg>
                        </button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>
        `;
    }

    generate(eventOrTrigger) {
        const trigger = eventOrTrigger?.currentTarget || eventOrTrigger;
        const id = trigger?.dataset?.modalGenerate;
        if (!id) return null;
        const modal = this.resolve(id) || this.create({ id, showImmediately: false });
        return this.open(modal, undefined, this.readOptions(trigger), trigger);
    }

    create(options = {}) {
        const { id = `modal-${Date.now()}-${++this.sequence}`, showImmediately = true, ...settings } = options;
        let modal = this.resolve(String(id));
        if (!modal) {
            modal = document.createElement('div');
            modal.className = 'modal';
            modal.dataset.modalId = id;
            modal.innerHTML = this.template();
            document.body.append(modal);
            this.prepare(modal);
        }
        this.resetState();
        this.setup(modal, settings);
        if (showImmediately) this.open(modal);
        return modal;
    }

    // Старый API Claw: setup(modal, title, content, selector).
    // Новый API: setup(modal, { title, description, content, className }).
    // Поддерживается также пятиаргументный вариант ng-prom.
    setup(modal, title = null, content = null, selector = null, fifth = null) {
        modal = this.resolve(modal);
        if (!modal) return null;
        let options;
        if (title && typeof title === 'object') {
            options = title;
        } else if (arguments.length >= 5) {
            options = { title, description: content, content: selector, selector: fifth };
        } else {
            options = { title, content, selector };
        }
        this.applyOptions(modal, options);
        if (options.description != null) {
            const description = modal.querySelector('.modal-description');
            if (description) this.defaultDescriptions.set(description, description.textContent);
        }
        return modal;
    }

    applyOptions(modal, options = {}) {
        const { title, description, content, className, selector } = options;
        // title/content принимают доверенный HTML, как в исходном Claw.
        for (const [value, query] of [[title, '.modal-title'], [content, '.modal-body']]) {
            const element = modal.querySelector(query);
            if (value != null && element && element.innerHTML !== String(value)) element.innerHTML = value;
        }
        if (description != null) this.setDescription(modal, description);
        const classes = className ?? selector;
        if (typeof classes === 'string' && classes.trim()) {
            modal.classList.add(...classes.trim().split(/\s+/));
        }
        this.syncLabels(modal);
    }

    setDescription(modal, description = this.description) {
        modal = this.resolve(modal);
        if (!modal) return;
        let element = modal.querySelector('.modal-description');
        // Не меняем исходный шаблон, пока описание действительно не нужно.
        if (!element && description != null && String(description) !== '') {
            const header = modal.querySelector('.modal-header');
            const content = modal.querySelector('.modal-content');
            if (!content) return;
            element = document.createElement('div');
            element.className = 'modal-description';
            if (header) header.after(element);
            else content.prepend(element);
        }
        if (!element) return;
        if (!this.defaultDescriptions.has(element)) {
            this.defaultDescriptions.set(element, element.textContent);
        }
        element.textContent = description ?? this.defaultDescriptions.get(element);
        element.hidden = !element.textContent.trim();
        this.syncLabels(modal);
    }

    open(modal, callback, options = {}, trigger = null) {
        const requested = modal;
        modal = this.resolve(modal);
        if (!modal) {
            this.resetState();
            console.error('Модальное окно не найдено:', requested);
            return null;
        }
        const settings = {
            title: this.title || undefined,
            description: this.description,
            content: this.content || undefined,
            selector: this.selector || undefined,
            ...options,
        };
        this.resetState();
        const alreadyOpen = modal.classList.contains('show');
        const previous = [...document.querySelectorAll('.modal.show')].filter((element) => element !== modal);
        const origin = trigger || document.activeElement;
        // При переходе между окнами сохраняем исходный внешний триггер.
        const previousOwner = previous.find((element) => element.contains(origin));
        const focusTarget = previousOwner ? this.returnFocus.get(previousOwner) : origin;
        previous.forEach((element) => this.close(element, { restoreFocus: false }));
        this.applyOptions(modal, settings);
        if (settings.description == null) this.setDescription(modal, null);
        this.prepare(modal);
        if (!alreadyOpen) {
            this.returnFocus.set(modal, focusTarget);
            // Фиксируем начальное состояние для CSS-анимации без setTimeout.
            modal.getBoundingClientRect();
            modal.inert = false;
            modal.removeAttribute('aria-hidden');
            modal.setAttribute('aria-modal', 'true');
            modal.classList.add('show');
            document.documentElement.classList.add('modal-open');
            // CSS visibility transitions may still be hidden in this frame.
            const focusWhenVisible = (attempt = 0) => {
                if (!modal.classList.contains('show') || modal.contains(document.activeElement)) return;
                this.focusFirst(modal);
                if (!modal.contains(document.activeElement) && attempt < 8) {
                    requestAnimationFrame(() => focusWhenVisible(attempt + 1));
                }
            };
            focusWhenVisible();
            modal.dispatchEvent(new CustomEvent('modal:opened', { bubbles: true }));
        }
        if (typeof callback === 'function') callback();
        return modal;
    }

    close(modal, { restoreFocus = true } = {}) {
        modal = this.resolve(modal);
        if (!modal?.classList.contains('show')) return;
        this.resetState();
        const origin = this.returnFocus.get(modal);
        this.returnFocus.delete(modal);
        modal.classList.remove('show');
        if (modal.contains(document.activeElement)) document.activeElement.blur();
        modal.inert = true;
        modal.setAttribute('aria-hidden', 'true');
        modal.removeAttribute('aria-modal');
        document.documentElement.classList.toggle('modal-open', !!document.querySelector('.modal.show'));
        modal.querySelectorAll('form[data-steps]').forEach((form) => form.reset());
        if (restoreFocus && origin?.isConnected && !origin.closest('[inert]')) origin.focus({ preventScroll: true });
        modal.dispatchEvent(new CustomEvent('modal:closed', { bubbles: true }));
    }

    focusable(modal) {
        return [...modal.querySelectorAll('a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]')]
            .filter((element) => element.tabIndex >= 0 && !element.matches(':disabled') &&
                !element.closest('[inert], [hidden]') && element.getClientRects().length &&
                getComputedStyle(element).visibility === 'visible');
    }

    focusFirst(modal) {
        const controls = this.focusable(modal);
        const target = controls.find((element) => element.hasAttribute('autofocus')) || controls[0] || modal;
        target.focus({ preventScroll: true });
    }

    trapFocus(event, modal) {
        if (event.key !== 'Tab') return;
        const controls = this.focusable(modal);
        const edge = event.shiftKey ? controls[0] : controls.at(-1);
        const target = event.shiftKey ? controls.at(-1) : controls[0];
        if (controls.includes(document.activeElement) && document.activeElement !== edge) return;
        event.preventDefault();
        (target || modal).focus({ preventScroll: true });
    }

    // Опциональный свайп для нижних панелей, использующих --account-sheet-offset.
    bindSheetSwipe(dialog, handle) {
        if (!this.resolve(dialog) || !(handle instanceof Element) || this.sheetHandles.has(handle)) return;
        this.sheetHandles.add(handle);
        let start = null;
        let pointerId = null;
        let distance = 0;
        let suppressClick = false;
        handle.addEventListener('pointerdown', (event) => {
            if (!event.isPrimary || event.button !== 0) return;
            start = event.clientY;
            pointerId = event.pointerId;
            distance = 0;
            suppressClick = false;
            handle.setPointerCapture(pointerId);
        });
        handle.addEventListener('pointermove', (event) => {
            if (start === null || event.pointerId !== pointerId) return;
            distance = Math.max(0, event.clientY - start);
            dialog.style.setProperty('--account-sheet-offset', `${distance}px`);
        });
        const finish = (event) => {
            if (start === null || event.pointerId !== pointerId) return;
            start = null;
            pointerId = null;
            suppressClick = distance > 5;
            dialog.style.removeProperty('--account-sheet-offset');
            if (event.type === 'pointerup' && distance >= 60) this.close(dialog);
        };
        for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) handle.addEventListener(type, finish);
        handle.addEventListener('click', (event) => {
            if (event.detail && suppressClick) {
                event.preventDefault();
                event.stopPropagation();
                suppressClick = false;
            }
        });
    }
}

// Сохраняем импорт экземпляра в app.js и добавляем API ng-prom.
const modal = new Modal();
window.modal = modal;
export { Modal };
export default modal;
