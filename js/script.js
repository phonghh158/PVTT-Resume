// Open and Close Language Setting List
document.querySelector('.option-button#show-language').addEventListener('click', () => {
    document.getElementById('setting-language').classList.toggle('active');
});

// Open and Close Navigation Bar
document.querySelector('.open-menu-button').addEventListener('click', () => {
    document.getElementById('wrapper-navbar').classList.toggle('active');
});


// Set Default
document.getElementById('menu-link-cover-page').addEventListener('click', () => {
    document.getElementById('wrapper-navbar').classList.remove('active');
    document.getElementById('open-menu-button').classList.add('hidden');
    document.getElementById('setting-language').classList.add('hidden');
    document.getElementById('setting-language').classList.remove('active');
    document.querySelectorAll('.wrapper-corner').forEach(corner => {
        corner.style.opacity = '0';
    });
});

document.getElementById('resume-title').addEventListener('click', () => {
    document.getElementById('wrapper-navbar').classList.add('active');
    document.getElementById('open-menu-button').classList.remove('hidden');
    document.getElementById('setting-language').classList.remove('hidden');
    document.querySelectorAll('.wrapper-corner').forEach(corner => {
        corner.style.opacity = '1';
    });
});

document.getElementById('click-arrow').addEventListener('click', () => {
    document.getElementById('wrapper-navbar').classList.add('active');
    document.getElementById('open-menu-button').classList.remove('hidden');
    document.getElementById('setting-language').classList.remove('hidden');
    document.querySelectorAll('.wrapper-corner').forEach(corner => {
        corner.style.opacity = '1';
    });
});

function activeOption(listId, optionId) {
    let optionActiveId = document.querySelector(`.option-list#${listId} .option.active`).id;

    if (optionActiveId !== optionId) {
        document.getElementById(optionActiveId).classList.remove('active');
        document.getElementById(optionId).classList.add('active');
    }
};

function activeMenuLink(id) {
    let menuLinkActive = document.querySelector('.menu-link.active');
    if (!menuLinkActive) {
        document.getElementById(id).classList.add('active');
    } else {
        let menuLinkActiveId = menuLinkActive.id;

        if (menuLinkActiveId !== id) {
            document.getElementById(menuLinkActiveId).classList.remove('active');
            document.getElementById(id).classList.add('active');
        }
    }
}

function convertKeyCase(key, type) {
    switch (type) {
        case "camel":
            return key.replace(/[-_](\w)/g, (_, c) => c.toUpperCase());

        case "snake":
            return key.replace(/([A-Z])/g, '_$1').toLowerCase();

        case "kebab":
            return key.replace(/([A-Z])/g, '-$1').toLowerCase();

        case "pascal":
            return key
                .replace(/[-_](\w)/g, (_, c) => c.toUpperCase())
                .replace(/^\w/, c => c.toUpperCase());
        default:
            return key; // giữ nguyên nếu không đúng kiểu
    }
}

// Load Language
// Helpers: get/set language in localStorage
function getCurrentLang() {
    return localStorage.getItem("language") || "vi";
}
function saveLanguage(lang) {
    localStorage.setItem('language', lang);
}

// Fetch & apply translations
async function applyTranslations(lang) {
    const langMap = {
        vi: 'vietnamese.json',
        en: 'english.json',
        ko: 'korean.json'
    };

    try {
        const response = await fetch(`res/json-language/${langMap[lang]}`);
        if (!response.ok) throw new Error(`Không thể load file ngôn ngữ: ${lang}`);
        const translations = await response.json();

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const text = key.split('.').reduce((obj, k) => obj && obj[k], translations);
            if (text) el.textContent = text;
        });

        // Dịch attribute nếu có
        document.querySelectorAll('[data-i18n-attr]').forEach(el => {
            const attrMap = el.getAttribute('data-i18n-attr').split(';');
            attrMap.forEach(pair => {
                const [attr, key] = pair.split(':');
                const value = key.split('.').reduce((obj, k) => obj && obj[k], translations);
                if (value) el.setAttribute(attr, value);
            });
        });

    } catch (err) {
        console.error(err);
    }
}

// Đổi ngôn ngữ khi click
function loadLanguage(languageCode) {
    const languageOptionActive = document.querySelector('.setting#setting-language .option-list#language-option-list .option.active');

    if (languageOptionActive.id !== languageCode) {
        // Đổi active class
        languageOptionActive.classList.remove('active');
        document.getElementById(languageCode).classList.add('active');

        // Cập nhật lang cho <html>
        document.documentElement.lang = languageCode;

        // Cập nhật font css
        if (languageCode === 'ko') {
            document.documentElement.style.setProperty('--font-text', '"Noto Sans KR", sans-serif');
            document.documentElement.style.setProperty('--font-title', '"Noto Sans KR", sans-serif');

            document.getElementById('greeting-text').style.textDecoration = 'none';
            document.getElementById('greeting-text').style.fontWeight = '600';

            document.querySelectorAll(".section-title span").forEach(title => {
                title.style.textDecoration = 'none';
                title.style.fontWeight = '700';
            });
        } else {
            document.documentElement.style.setProperty('--font-text', '"Be Vietnam Pro", sans-serif');
            document.documentElement.style.setProperty('--font-title', '"Anton", sans-serif');

            document.getElementById('greeting-text').style.textDecoration = 'underline';
            document.getElementById('greeting-text').style.fontWeight = '400';

            document.querySelectorAll(".section-title span").forEach(title => {
                title.style.textDecoration = 'underline';
                title.style.fontWeight = '800';
            });
        }

        // Lưu vào localStorage
        saveLanguage(languageCode);

        // Áp dụng bản dịch
        applyTranslations(languageCode);
    }
}


document.addEventListener("DOMContentLoaded", () => {
    const lang = getCurrentLang();
    loadLanguage(lang);

    // ScrollSpy
    const sections = document.querySelectorAll("section[id]");

    function getThresholdByScreenWidth() {
        const width = window.innerWidth;
        if (width <= 767) return 0.66;
        if (width > 768 && width <= 1024) return 0.8;
        if (width > 1025 && width <= 1439) return 0.75;
        return 0.8;
    }

    let observer = null;

    function createObserver() {
        // Hủy observer cũ nếu có
        if (observer) {
            observer.disconnect();
        }

        observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute("id");
                    const link = document.querySelector(`.menu-link[href="#${id}"]`);

                    if (!link) return;

                    // Cập nhật hiệu ứng giao diện
                    activeMenuLink(link.id);

                    // Cập nhật URL trên thanh địa chỉ mà không reload trang
                    if (history.pushState) {
                        history.replaceState(null, null, `#${id}`);
                    } else {
                        location.hash = `#${id}`;
                    }
                }
            });
        }, {
            root: null,
            rootMargin: "0px",
            threshold: getThresholdByScreenWidth()
        });

        // Bắt đầu theo dõi tất cả section
        sections.forEach(section => observer.observe(section));
    }

    // Gọi lần đầu khi DOM sẵn sàng
    createObserver();

    // Gọi lại nếu màn hình thay đổi kích thước
    window.addEventListener("resize", () => {
        createObserver();
    });
});



function updateScreenInfo() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const r = (w / h).toFixed(2);

    document.getElementById('screen-info').innerText = `wxh: ${w}x${h}\nr: ${r}`;

    console.log(`Width: ${w}px, Height: ${h}px, Ratio: ${r}`);
            
    return { w, h, r };
}

updateScreenInfo();
window.addEventListener('resize', updateScreenInfo);
