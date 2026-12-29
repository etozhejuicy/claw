class Dropdown {
    static instances = new WeakMap();

    constructor(selector, options = {}) {
        this.options = options;
        this.selector = typeof selector === 'string' ? document.querySelector(selector) : selector;
        this.method = this.options.method === 'click' ? 'click' : 'hover';
        this.dropdownWrapper = this.selector?.nextElementSibling;
        this.closeTimeout = null;

        if (!this.selector || !this.dropdownWrapper?.classList.contains('dropdown-wrapper')
            || !this.selector.closest('.dropdown')) return;
        const existing = Dropdown.instances.get(this.selector);
        if (existing) return existing;
        Dropdown.instances.set(this.selector, this);

        // Инициализация
        this.init();
    }

    init() {
        if (this.initialized) return;
        this.initialized = true;

        // Устанавливаем начальные атрибуты доступности
        this.setupAccessibility();

        // Привязываем события
        this.bindEvents();
    }

    setupAccessibility() {
        // Добавляем атрибуты доступности
        this.selector.setAttribute('aria-expanded', 'false');
        this.selector.setAttribute('aria-haspopup', 'true');

        // Если у wrapper нет ID, создаём его
        if (!this.dropdownWrapper.id) {
            this.dropdownWrapper.id = `dropdown-${Math.random().toString(36).substr(2, 9)}`;
        }
        this.selector.setAttribute('aria-controls', this.dropdownWrapper.id);
    }

    bindEvents() {
        const dropdownContainer = this.selector.closest('.dropdown');

        if (this.method === 'hover') {
            // Открываем при наведении на контейнер
            dropdownContainer.addEventListener('mouseenter', () => {
                clearTimeout(this.closeTimeout);
                this.open()
            });

            // Закрываем только если курсор покидает весь контейнер
            dropdownContainer.addEventListener('mouseleave', (e) => {
                if (!dropdownContainer.contains(e.relatedTarget)) {
                    this.closeTimeout = setTimeout(() => this.close(), 300);
                }
            });

            this.dropdownWrapper.addEventListener('mouseenter', () => {
                clearTimeout(this.closeTimeout);
            });

            // Клавиатурный click (Enter/Space) не зависит от наведения.
            this.selector.addEventListener('click', (event) => {
                if (event.detail === 0) this.toggle();
            });

            // Для мобильных устройств: toggle при касании
            this.selector.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.toggle();
            });
        } else {
            // Для click: переключаем состояние при клике на триггере
            this.selector.addEventListener('click', () => this.toggle());
        }

        dropdownContainer.addEventListener('keydown', (event) => {
            if (this.selector.contains(event.target) && ['Enter', ' '].includes(event.key)) {
                event.preventDefault();
                this.toggle();
                return;
            }
            if (event.key === 'Escape' && this.selector.getAttribute('aria-expanded') === 'true') {
                event.preventDefault();
                this.close();
                this.selector.focus();
            }
        });
        dropdownContainer.addEventListener('focusout', (event) => {
            if (!dropdownContainer.contains(event.relatedTarget)) this.close();
        });

        // Закрываем при клике вне dropdown
        document.addEventListener('click', (e) => {
            if (!dropdownContainer.contains(e.target)) {
                this.close();
            }
        });
    }


    toggle() {
        const isExpanded = this.selector.getAttribute('aria-expanded') === 'true';

        if (isExpanded) {
            this.close();
        } else {
            // Сначала закрываем все остальные dropdown'ы
            this.open();
        }
    }

    open() {
        if (!this.initialized) return;
        clearTimeout(this.closeTimeout);
        Dropdown.closeAll(this.selector);
        this.selector.classList.add('dropdown-trigger--active');
        this.selector.setAttribute('aria-expanded', 'true');
        this.dropdownWrapper.classList.add('dropdown-wrapper--visible');
        // this.dropdownWrapper.style.display = 'block';
    }

    close() {
        if (!this.initialized) return;
        clearTimeout(this.closeTimeout);
        this.selector.classList.remove('dropdown-trigger--active');
        this.selector.setAttribute('aria-expanded', 'false');
        this.dropdownWrapper.classList.remove('dropdown-wrapper--visible');
        // this.dropdownWrapper.style.display = 'none';
    }

    static closeAll(except = null) {
        // Находим все dropdown triggers и закрываем их
        document.querySelectorAll('.dropdown-trigger').forEach(trigger => {
            if (trigger === except) return;
            const instance = Dropdown.instances.get(trigger);
            if (instance) { instance.close(); return; }
            const dropdownWrapper = trigger.nextElementSibling;
            trigger.classList.remove('dropdown-trigger--active');
            trigger.setAttribute('aria-expanded', 'false');
            if (dropdownWrapper?.classList.contains("dropdown-wrapper")) {
                dropdownWrapper.classList.remove('dropdown-wrapper--visible');
            }
        });
    }
}

export default Dropdown;
