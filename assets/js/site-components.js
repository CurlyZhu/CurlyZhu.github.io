/*
 * Shared layout components (sidenav + footer) synced across index, publications, and random.
 * Edit SITE_CONFIG below to update shared metadata, navigation, or footer links site-wide.
 */
(function () {
    "use strict";

    var SITE_CONFIG = {
        lastUpdated: "Dec 2026",
        avatarSrc: "assets/images/photos/cutest_kohane.jpg",
        avatarAlt: "Header Logo",
        navItems: [
            { id: "home", label: "Home", href: "index.html" },
            { id: "publications", label: "Publications", href: "publications.html" },
            { id: "random", label: "More & Random", href: "random.html" }
        ],
        midnightBadgeSrc: "assets/images/badges/zutomayo_toggle.png",
        midnightLinkHref: "https://www.youtube.com/watch?v=iyCRK5WfFOI",
        templateCreditHref: "https://github.com/luost26/academic-homepage",
        noClaudeHref: "random.html#no-claude:~:text=through%20Jekyll%20now.-,No%20Anthropic%20/%20Claude,-%3A%20Following%20Anthropic%27s",
        noClaudeLabel: "No Anthropic / Claude"
    };

    class SiteSidenav extends HTMLElement {
        connectedCallback() {
            if (this._rendered) {
                return;
            }
            this._rendered = true;

            var activeId = (this.getAttribute("active") || "").trim().toLowerCase();
            var navLinksHtml = SITE_CONFIG.navItems.map(function (item) {
                var activeClass = item.id === activeId ? ' class="active"' : "";
                return '<a href="' + item.href + '"' + activeClass + ' style="color: #e0e0e0!important;">' + item.label + "</a>";
            }).join("\n            ");

            this.innerHTML =
                '<button class="hamburger" id="hamburger" type="button" aria-label="Toggle navigation menu" aria-expanded="false">☰</button>\n' +
                '<div class="overlay" id="overlay"></div>\n' +
                '<nav class="sidenav" id="sidenav">\n' +
                '    <div class="sidenav-header" style="margin-top: 18pt;">\n' +
                '        <img src="' + SITE_CONFIG.avatarSrc + '" alt="' + SITE_CONFIG.avatarAlt + '">\n' +
                '    </div>\n' +
                '    <div class="sidenav-menu">\n' +
                '        ' + navLinksHtml + '\n' +
                '    </div>\n' +
                '    <div class="sidenav-extras mt-5 mb-0">\n' +
                '        <img src="' + SITE_CONFIG.midnightBadgeSrc + '" width="40%" style="margin-left: 30%;" alt="ZUTOMAYO">\n' +
                '    </div>\n' +
                '    <div class="sidenav-extras mt-2 mb-2" style="margin-left: 12%;">\n' +
                '        <p style="max-width: 160px; text-align: justify;"><i>Perhaps a day/night mode toggle should have appeared here, but... <br><a target="_blank" rel="noopener noreferrer" href="' + SITE_CONFIG.midnightLinkHref + '">if only it\'d always be midnight.</a></i></p>\n' +
                '    </div>\n' +
                '</nav>';

            var hamburger = this.querySelector("#hamburger");
            var sidebar = this.querySelector("#sidenav");
            var overlay = this.querySelector("#overlay");

            function setOpen(isOpen) {
                sidebar.classList.toggle("active", isOpen);
                hamburger.classList.toggle("active", isOpen);
                overlay.classList.toggle("active", isOpen);
                hamburger.textContent = isOpen ? "✕" : "☰";
                hamburger.setAttribute("aria-expanded", String(isOpen));
            }

            if (hamburger && sidebar && overlay) {
                hamburger.addEventListener("click", function () {
                    setOpen(!sidebar.classList.contains("active"));
                });
                overlay.addEventListener("click", function () {
                    setOpen(false);
                });
                document.addEventListener("keydown", function (event) {
                    if (event.key === "Escape" && sidebar.classList.contains("active")) {
                        setOpen(false);
                    }
                });
            }
        }
    }

    class SiteFooter extends HTMLElement {
        connectedCallback() {
            if (this._rendered) {
                return;
            }
            this._rendered = true;

            var width = this.getAttribute("container-width") || "92%";

            this.innerHTML =
                '<footer class="footer">\n' +
                '    <div class="container-fluid" style="width: ' + width + ';">\n' +
                '        <div class="row my-3 align-items-center">\n' +
                '            <div class="col-12 col-md-6">\n' +
                '                <div class="text-muted footer-meta" style="font-size: 10pt;">\n' +
                '                    <i>Last updated: ' + SITE_CONFIG.lastUpdated + '</i>\n' +
                '                    <span class="footer-sep" aria-hidden="true">·</span>\n' +
                '                    <a href="' + SITE_CONFIG.noClaudeHref + '" title="Anthropic / Claude crawlers and entities excluded under MITNC-1.0">' + SITE_CONFIG.noClaudeLabel + '</a>\n' +
                '                </div>\n' +
                '            </div>\n' +
                '            <div class="col-12 col-md-6">\n' +
                '                <div class="text-md-right text-muted mt-1 mt-md-0" style="font-size: 10pt;">\n' +
                '                    Crafted from <a href="' + SITE_CONFIG.templateCreditHref + '" target="_blank" rel="noopener noreferrer"><i class="fas fa-pencil-ruler"></i> academic-homepage</a>\n' +
                '                </div>\n' +
                '            </div>\n' +
                '        </div>\n' +
                '    </div>\n' +
                '</footer>';
        }
    }

    if (!customElements.get("site-sidenav")) {
        customElements.define("site-sidenav", SiteSidenav);
    }
    if (!customElements.get("site-footer")) {
        customElements.define("site-footer", SiteFooter);
    }
})();
