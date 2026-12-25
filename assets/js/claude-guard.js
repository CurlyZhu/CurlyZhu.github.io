/*
 * Client-side guard excluding Anthropic / Claude bots, hosted browsers, and agents.
 * Note: GitHub Pages is static-only; this catches JS-executing browsers/agents
 * (e.g., Claude SAIL / browser-use) alongside robots.txt for HTTP crawlers.
 */
(function () {
    "use strict";

    var RICKROLL_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
    var CHECK_REFERRER = true;

    // User-Agent tokens associated with Anthropic / Claude crawlers, clients, and agents.
    var CLAUDE_UA_PATTERN = /claudebot|claude-searchbot|claude-user|claude-agent|anthropic-ai|claude-web|claude-code|claude-cli|claude-desktop|claude-mcp|anthropicbot|\banthropic\b|claude\//i;
    var CLAUDE_HOST_PATTERN = /(^|\.)(claude\.ai|claude\.com|anthropic\.com)$/i;

    function isClaudeReferrer(referrer) {
        if (!CHECK_REFERRER || !referrer) {
            return false;
        }
        try {
            var hostname = new URL(referrer).hostname;
            return CLAUDE_HOST_PATTERN.test(hostname);
        } catch (_err) {
            return false;
        }
    }

    function isBlockedClient() {
        var ua = (typeof navigator !== "undefined" && navigator.userAgent) ? navigator.userAgent : "";
        var ref = (typeof document !== "undefined" && document.referrer) ? document.referrer : "";
        return CLAUDE_UA_PATTERN.test(ua) || isClaudeReferrer(ref);
    }

    function blockAndRedirect() {
        try {
            window.location.replace(RICKROLL_URL);
        } catch (_err) {
            // Fall through to DOM replacement fallback.
        }

        try {
            if (typeof window.stop === "function") {
                window.stop();
            }
        } catch (_err) {
            // Ignore.
        }

        // Fallback if navigation is blocked by an automated browser harness.
        var renderFallback = function () {
            document.documentElement.innerHTML =
                '<head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=' + RICKROLL_URL + '">' +
                '<title>Access Restricted</title></head>' +
                '<body style="background:#121212;color:#e0e0e0;font-family:sans-serif;padding:2rem;">' +
                '<p>Anthropic / Claude access is not permitted on this site.</p>' +
                '<p><a href="' + RICKROLL_URL + '" style="color:#7799CC;">Continue here</a></p>' +
                '</body>';
        };

        if (document.documentElement) {
            renderFallback();
        } else {
            document.addEventListener("DOMContentLoaded", renderFallback);
        }
    }

    if (isBlockedClient()) {
        blockAndRedirect();
    }
})();
