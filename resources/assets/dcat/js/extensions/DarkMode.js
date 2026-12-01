
export default class DarkMode {
    constructor(Dcat) {
        this.options = {
            sidebar_dark: Dcat.config.sidebar_dark,
            dark_mode: Dcat.config.dark_mode,
            class: {
                dark: 'dark-mode',
                sidebarLight: Dcat.config.sidebar_light_style || 'sidebar-light-primary',
                sidebarDark: 'sidebar-dark-white',
            }
        };

        Dcat.darkMode = this;

        // Dcat is created right after <body>: apply a saved dark theme now, so pages never show light first
        try {
            if (localStorage.getItem('dcat-admin-theme-mode') === 'dark' && document.body) {
                document.body.classList.add(this.options.class.dark);
            }
        } catch (e) {}
    }

    // 暗黑模式切换按钮
    initSwitcher (selector) {
        var storage = localStorage || {setItem:function () {}, getItem: function () {}},
            darkMode = this,
            key = 'dcat-admin-theme-mode',
            icon = '.dark-mode-switcher i';

        function switchMode(theme) {
            switch (theme) {
                case 'dark': {
                    $(icon).addClass('icon-sun').removeClass('icon-moon');
                    darkMode.display(true);
                    break;
                }
                case 'def': {
                    darkMode.display(false);
                    $(icon).removeClass('icon-sun').addClass('icon-moon');
                    break;
                }
                default: {
                    break;
                }
            }
        }

        switchMode(storage.getItem(key));

        $(document).off('click', selector).on('click', selector, function () {
            $(icon).toggleClass('icon-sun icon-moon');

            if ($(icon).hasClass('icon-moon')) {
                switchMode('def');

                storage.setItem(key, 'def');

            } else {
                storage.setItem(key, 'dark');

                switchMode('dark')
            }
        })

        window.addEventListener('storage', function (event) {
            if (event.key === key) {
                switchMode(event.newValue);
            }
        });
    }

    toggle() {
        if ($('body').hasClass(this.options.class.dark)) {
            this.display(false)
        } else {
            this.display(true)
        }
    }

    display(show) {
        let $document = $(document),
            $body = $('body'),
            $sidebar = $('.main-menu .main-sidebar'),
            options = this.options,
            cls = options.class,
            root = document.documentElement,
            changes = $body.hasClass(cls.dark) !== !! show,
            reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function apply() {
            if (show) {
                $body.addClass(cls.dark);
                $sidebar.removeClass(cls.sidebarLight).addClass(cls.sidebarDark);

                $document.trigger('dark-mode.shown');

                return;
            }

            $body.removeClass(cls.dark);
            if (! options.sidebar_dark) {
                $sidebar.addClass(cls.sidebarLight).removeClass(cls.sidebarDark);
            }

            $document.trigger('dark-mode.hide');
        }

        // Switch with every element's own transition turned off (they used to fade at different speeds),
        // then let them work again
        function switchNow() {
            root.classList.add('theme-switching');
            apply();
            window.getComputedStyle(document.body).backgroundColor; // apply the new colours now
            root.classList.remove('theme-switching');
        }

        // A real toggle on a loaded page cross-fades the whole page at once (browsers without View
        // Transitions switch instantly). The initial switch while the page is loading never animates.
        if (changes && document.readyState !== 'loading' && document.startViewTransition && ! reduceMotion) {
            document.startViewTransition(switchNow);

            return;
        }

        switchNow();
    }
}