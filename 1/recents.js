document.addEventListener("DOMContentLoaded", function () {
    const sortBtn = document.getElementById("sortDropdownBtn");
    const sortMenu = document.getElementById("sortMenu");
    const sortOptions = sortMenu?.querySelectorAll(".sort-option");
    const sidebar = document.querySelector('.sidebar');
    const libraryContent = document.querySelector('.library-content');

    const originalItems = [];
    if (libraryContent) {
        libraryContent.querySelectorAll('.library-item').forEach(item => {
            const titleEl = item.querySelector('.item-title');
            if (titleEl && !item.dataset.originalTitle) {
                item.dataset.originalTitle = titleEl.textContent.trim();
            }
            originalItems.push(item);
        });
    }
    try {
        console.log('[recents] captured originalItems:', originalItems.length);
        originalItems.forEach((it, i) => {
            console.log(`[recents] item[${i}] title=`, (it.querySelector('.item-title')||{textContent:''}).textContent.trim(), 'data-type=', it.dataset && it.dataset.type);
        });
    } catch (e) {
        console.warn('[recents] debug log failed', e);
    }

    originalItems.forEach(item => {
        if (!item.dataset.type) {
            const subtitleEl = item.querySelector('.item-subtitle');
            const subtitle = subtitleEl ? subtitleEl.textContent.trim().toLowerCase() : '';
            if (subtitle.indexOf('artist') !== -1) item.dataset.type = 'artist';
            else if (subtitle.indexOf('playlist') !== -1 || item.classList.contains('liked-songs')) item.dataset.type = 'playlist';
            else item.dataset.type = 'unknown';
        }
    });

    if (!window._originalLibraryItems) window._originalLibraryItems = originalItems.slice();

    const searchBtn = document.querySelector('.search-library-btn');
    const searchInput = document.getElementById('librarySearchInput');
    function debounce(fn, wait) {
        let t;
        return (...args) => {
            clearTimeout(t);
            t = setTimeout(() => fn.apply(this, args), wait);
        };
    }

    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            if (searchInput.style.display === 'none' || !searchInput.style.display) {
                searchInput.style.display = 'block';
                searchInput.focus();
                searchInput.select();
            } else {
                searchInput.value = '';
                searchInput.style.display = 'none';
                const activeOpt = document.querySelector('.sort-option.active');
                const viewSlug = activeOpt ? 'view-' + activeOpt.textContent.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-]/g, '') : 'view-recents';
                applyView(viewSlug);
            }
        });

        const doFilter = debounce(function () {
            const q = searchInput.value.trim().toLowerCase();
            filterLibrary(q);
        }, 180);

        searchInput.addEventListener('input', doFilter);

        searchInput.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                searchInput.value = '';
                searchInput.style.display = 'none';
                const activeOpt = document.querySelector('.sort-option.active');
                const viewSlug = activeOpt ? 'view-' + activeOpt.textContent.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-]/g, '') : 'view-recents';
                applyView(viewSlug);
            }
        });
    }

    const navTabs = document.querySelectorAll('.nav-tab');
    if (navTabs && navTabs.length) {
        console.log('[recents] navTabs count =', navTabs.length);
        navTabs.forEach(tab => {
            tab.addEventListener('click', function () {
                console.log('[recents] nav-tab clicked:', this.textContent.trim());
                navTabs.forEach(t => t.classList.remove('active'));
                this.classList.add('active');
                const text = this.textContent.trim().toLowerCase();
                if (text === 'playlists' || text === 'artists') {
                    applyTypeFilter(text);
                } else {
                    applyTypeFilter('all');
                }
            });
        });
        const activeTab = document.querySelector('.nav-tab.active');
        if (activeTab) {
            const t = activeTab.textContent.trim().toLowerCase();
            applyTypeFilter(t === 'artists' ? 'artists' : (t === 'playlists' ? 'playlists' : 'all'));
        }
    }

    if (sortBtn && sortMenu) {
        sortBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            sortMenu.classList.toggle("show");
        });

        document.addEventListener("click", function () {
            sortMenu.classList.remove("show");
        });

        sortOptions?.forEach(option => {
            option.addEventListener("click", function () {
                sortOptions.forEach(opt => opt.classList.remove("active"));
                this.classList.add("active");
                sortBtn.childNodes[0].nodeValue = this.textContent + " ";
                sortMenu.classList.remove("show");
                if (sidebar) {
                    sidebar.className = sidebar.className
                        .split(/\s+/)
                        .filter(c => !c.startsWith('view-'))
                        .join(' ')
                        .trim();

                    const slug = 'view-' + this.textContent.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-]/g, '');
                    sidebar.classList.add(slug);
                }

                const viewSlug = 'view-' + this.textContent.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-]/g, '');
                applyView(viewSlug);
            });
        });
    }
});


function applyView(view) {
    const libraryContent = document.querySelector('.library-content');
    if (!libraryContent) return;

    const originalItems = Array.from(libraryContent.querySelectorAll('.library-item'));

   
    const backup = [];
    if (window._originalLibraryItems && window._originalLibraryItems.length) {
        backup.push(...window._originalLibraryItems);
    } else {
        backup.push(...originalItems);
        window._originalLibraryItems = backup.slice();
    }

    function renderOriginal() {
        libraryContent.innerHTML = '';
        backup.forEach(it => libraryContent.appendChild(it));
        applyHighlightToLibrary(window._libraryQuery || '');
    }

    function renderReversed() {
        libraryContent.innerHTML = '';
        backup.slice().reverse().forEach(it => libraryContent.appendChild(it));
        applyHighlightToLibrary(window._libraryQuery || '');
    }

    function renderAlphabetical() {
        const groups = {};
        backup.forEach(item => {
            const titleEl = item.querySelector('.item-title');
            const title = titleEl ? titleEl.textContent.trim() : '';
            const first = title.charAt(0).toUpperCase() || '#';
            const key = /[A-Z]/.test(first) ? first : '#';
            if (!groups[key]) groups[key] = [];
            groups[key].push(item);
        });

        const sortedKeys = Object.keys(groups).sort((a, b) => {
            if (a === '#') return 1;
            if (b === '#') return -1;
            return a.localeCompare(b);
        });

        libraryContent.innerHTML = '';
        sortedKeys.forEach(key => {
            const group = document.createElement('div');
            group.className = 'library-group';

            const header = document.createElement('div');
            header.className = 'group-header';
            header.textContent = key;

            group.appendChild(header);
            groups[key].forEach(item => group.appendChild(item));
            libraryContent.appendChild(group);
        });
        applyHighlightToLibrary(window._libraryQuery || '');
    }

    switch (view) {
        case 'view-alphabetical':
            renderAlphabetical();
            break;
        case 'view-recently-added':
            renderReversed();
            break;
        default:
            renderOriginal();
            break;
    }
}


function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function applyHighlightToLibrary(query) {
    const libraryContent = document.querySelector('.library-content');
    if (!libraryContent) return;
    const titles = libraryContent.querySelectorAll('.item-title');
    if (!query) {
        titles.forEach(t => {
            const parent = t.closest('.library-item');
            if (parent && parent.dataset && parent.dataset.originalTitle) {
                t.innerHTML = parent.dataset.originalTitle;
            }
        });
        return;
    }

    const rx = new RegExp(escapeRegExp(query), 'ig');
    titles.forEach(t => {
        const parent = t.closest('.library-item');
        const original = parent && parent.dataset && parent.dataset.originalTitle ? parent.dataset.originalTitle : t.textContent;
        const highlighted = original.replace(rx, match => `<span class="highlight">${match}</span>`);
        t.innerHTML = highlighted;
    });
}


    function applyTypeFilter(type) {
        const libraryContent = document.querySelector('.library-content');
        if (!libraryContent) return;

        const backup = (window._originalLibraryItems && window._originalLibraryItems.length) ? window._originalLibraryItems.slice() : Array.from(libraryContent.querySelectorAll('.library-item'));

        console.log('[recents] applyTypeFilter', { type, backupCount: backup.length });

        let filtered = backup.filter(item => {
            const dataType = item.dataset && item.dataset.type ? item.dataset.type.toLowerCase() : null;
            if (dataType) {
                if (type === 'playlists') return dataType === 'playlist';
                if (type === 'artists') return dataType === 'artist';
                return true;
            }

            const subtitleEl = item.querySelector('.item-subtitle');
            const subtitle = subtitleEl ? subtitleEl.textContent.trim().toLowerCase() : '';
            const isPlaylist = subtitle.indexOf('playlist') !== -1 || item.classList.contains('liked-songs');
            const isArtist = subtitle.indexOf('artist') !== -1;

            if (type === 'playlists') return isPlaylist;
            if (type === 'artists') return isArtist;
            return true;
        });

        const searchInput = document.getElementById('librarySearchInput');
        const q = searchInput && searchInput.style.display !== 'none' ? searchInput.value.trim().toLowerCase() : '';
        if (q) {
            filtered = filtered.filter(item => {
                const titleEl = item.querySelector('.item-title');
                const subtitleEl = item.querySelector('.item-subtitle');
                const title = titleEl ? titleEl.textContent.trim().toLowerCase() : '';
                const subtitle = subtitleEl ? subtitleEl.textContent.trim().toLowerCase() : '';
                return title.indexOf(q) !== -1 || subtitle.indexOf(q) !== -1;
            });
        }

        libraryContent.innerHTML = '';
        console.log('[recents] filteredCount=', filtered.length, 'titles=', filtered.map(it => (it.querySelector('.item-title')||{textContent:''}).textContent.trim()));
        if (filtered.length === 0) {
            const no = document.createElement('div');
            no.className = 'no-results';
            no.textContent = 'No results';
            libraryContent.appendChild(no);
            return;
        }

        const sidebar = document.querySelector('.sidebar');
        const activeView = sidebar ? Array.from(sidebar.classList).find(c => c.startsWith('view-')) : null;
        if (activeView === 'view-alphabetical') {
            const groups = {};
            filtered.forEach(item => {
                const titleEl = item.querySelector('.item-title');
                const title = titleEl ? titleEl.textContent.trim() : '';
                const first = title.charAt(0).toUpperCase() || '#';
                const key = /[A-Z]/.test(first) ? first : '#';
                if (!groups[key]) groups[key] = [];
                groups[key].push(item);
            });
            const sortedKeys = Object.keys(groups).sort((a, b) => {
                if (a === '#') return 1;
                if (b === '#') return -1;
                return a.localeCompare(b);
            });
            sortedKeys.forEach(key => {
                const group = document.createElement('div');
                group.className = 'library-group';
                const header = document.createElement('div');
                header.className = 'group-header';
                header.textContent = key;
                group.appendChild(header);
                groups[key].forEach(item => group.appendChild(item));
                libraryContent.appendChild(group);
            });
        } else {
            filtered.forEach(item => libraryContent.appendChild(item));
        }
    }


function filterLibrary(query) {
    const libraryContent = document.querySelector('.library-content');
    if (!libraryContent) return;

    const backup = (window._originalLibraryItems && window._originalLibraryItems.length) ? window._originalLibraryItems.slice() : Array.from(libraryContent.querySelectorAll('.library-item'));

    if (!query) {
        const activeOpt = document.querySelector('.sort-option.active');
        const viewSlug = activeOpt ? 'view-' + activeOpt.textContent.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-]/g, '') : 'view-recents';
        applyView(viewSlug);
        const activeOpt = document.querySelector('.sort-option.active');
        return;
    }

    const matches = backup.filter(item => {
        const titleEl = item.querySelector('.item-title');
        const subtitleEl = item.querySelector('.item-subtitle');
        const title = titleEl ? titleEl.textContent.trim().toLowerCase() : '';
        const subtitle = subtitleEl ? subtitleEl.textContent.trim().toLowerCase() : '';
        return title.indexOf(query) !== -1 || subtitle.indexOf(query) !== -1;
    });

    libraryContent.innerHTML = '';
    if (matches.length === 0) {
        const no = document.createElement('div');
        no.className = 'no-results';
        no.textContent = 'No results';
        libraryContent.appendChild(no);
        return;
    }

    const sidebar = document.querySelector('.sidebar');
    const activeView = sidebar ? Array.from(sidebar.classList).find(c => c.startsWith('view-')) : null;
    if (activeView === 'view-alphabetical') {
        const groups = {};
        matches.forEach(item => {
            const titleEl = item.querySelector('.item-title');
            const title = titleEl ? titleEl.textContent.trim() : '';
            const first = title.charAt(0).toUpperCase() || '#';
            const key = /[A-Z]/.test(first) ? first : '#';
            if (!groups[key]) groups[key] = [];
            groups[key].push(item);
        });
        const sortedKeys = Object.keys(groups).sort((a, b) => {
            if (a === '#') return 1;
            if (b === '#') return -1;
            return a.localeCompare(b);
        });
        sortedKeys.forEach(key => {
            const group = document.createElement('div');
            group.className = 'library-group';
            const header = document.createElement('div');
            header.className = 'group-header';
            header.textContent = key;
            group.appendChild(header);
            groups[key].forEach(item => group.appendChild(item));
            libraryContent.appendChild(group);
        });
    } else {
        matches.forEach(item => libraryContent.appendChild(item));
    }
}

(function createLibraryContextMenu() {
    if (document.getElementById('libraryContextMenu')) return;
    const menu = document.createElement('div');
    menu.id = 'libraryContextMenu';
    menu.className = 'library-context-menu';
    menu.innerHTML = '<div class="menu-item" data-action="unfollow">Unfollow</div>' +
                     '<div class="menu-item" data-action="remove">Remove from profile</div>' +
                     '<div class="menu-item danger" data-action="delete">Delete</div>';
    document.body.appendChild(menu);

    document.addEventListener('click', function (e) {
        if (!menu.contains(e.target)) {
            menu.classList.remove('show');
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') menu.classList.remove('show');
    });

    menu.addEventListener('click', function (e) {
        const actionEl = e.target.closest('.menu-item');
        if (!actionEl) return;
        const action = actionEl.dataset.action;
        const targetId = menu.dataset.targetId;
        const targetEl = targetId ? document.querySelector('[data-context-id="' + targetId + '"]') : null;

        if (!targetEl) {
            console.warn('[recents] context action but no target');
            menu.classList.remove('show');
            return;
        }

        if (action === 'unfollow') {
            const type = targetEl.dataset && targetEl.dataset.type ? targetEl.dataset.type.toLowerCase() : null;
            if (type === 'artist') {
                targetEl.remove();
                console.log('[recents] Removed from profile (unfollow) artist', (targetEl.querySelector('.item-title')||{}).textContent);
            } else {
                targetEl.classList.add('unfollowed');
                console.log('[recents] Unfollowed (marked) item', (targetEl.querySelector('.item-title')||{}).textContent);
            }
        } else if (action === 'remove') {
            targetEl.remove();
            console.log('[recents] Removed from profile', (targetEl.querySelector('.item-title')||{}).textContent);
        } else if (action === 'delete') {
            if (confirm('Delete this playlist?')) {
                targetEl.remove();
                console.log('[recents] Deleted playlist', (targetEl.querySelector('.item-title')||{}).textContent);
            }
        }

        try {
            const activeTab = document.querySelector('.nav-tab.active');
            const tabText = activeTab ? activeTab.textContent.trim().toLowerCase() : null;
            if (tabText === 'artists' || tabText === 'playlists') {
                applyTypeFilter(tabText === 'artists' ? 'artists' : 'playlists');
            } else {
                const activeOpt = document.querySelector('.sort-option.active');
                const viewSlug = activeOpt ? 'view-' + activeOpt.textContent.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-]/g, '') : 'view-recents';
                applyView(viewSlug);
            }
        } catch (e) {
            console.warn('[recents] refresh after context action failed', e);
        }

        menu.classList.remove('show');
    });

    ['scroll', 'resize'].forEach(evt => window.addEventListener(evt, () => menu.classList.remove('show')));
})();

document.addEventListener('contextmenu', function (e) {
    const item = e.target.closest('.library-item');
    const menu = document.getElementById('libraryContextMenu');
    if (!item || !menu) return; // không phải trên item thư viện

    e.preventDefault();

    if (!item.dataset.contextId) item.dataset.contextId = 'li_' + Math.random().toString(36).slice(2,9);
    item.setAttribute('data-context-id', item.dataset.contextId);

    const type = (item.dataset && item.dataset.type) ? item.dataset.type.toLowerCase() : null;
    const unfollowEl = menu.querySelector('[data-action="unfollow"]');
    const removeEl = menu.querySelector('[data-action="remove"]');
    const deleteEl = menu.querySelector('[data-action="delete"]');

    if (type === 'artist') {
        unfollowEl.style.display = 'flex';
        removeEl.style.display = 'none';
        deleteEl.style.display = 'none';
    } else if (type === 'playlist') {
        unfollowEl.style.display = 'none';
        removeEl.style.display = 'flex';
        deleteEl.style.display = 'flex';
    } else {
        unfollowEl.style.display = 'none';
        removeEl.style.display = 'flex';
        deleteEl.style.display = 'none';
    }

    menu.dataset.targetId = item.dataset.contextId;

    const padding = 8;
    let x = e.clientX;
    let y = e.clientY;
    const rect = menu.getBoundingClientRect();
    if (x + rect.width + padding > window.innerWidth) x = window.innerWidth - rect.width - padding;
    if (y + rect.height + padding > window.innerHeight) y = window.innerHeight - rect.height - padding;

    menu.style.left = x + 'px';
    menu.style.top = y + 'px';
    menu.classList.add('show');
});

document.addEventListener('DOMContentLoaded', function () {
    const activeOpt = document.querySelector('.sort-option.active');
    if (activeOpt) {
        const slug = 'view-' + activeOpt.textContent.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-]/g, '');
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) sidebar.classList.add(slug);
        applyView(slug);
    }
});