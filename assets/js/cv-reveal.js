/*
 * Lightweight human-gated CV reveal widget (no CAPTCHA, no plaintext URL in HTML/JS).
 *
 * How to set or rotate your Google Drive CV link:
 *   1. Upload your CV PDF to Google Drive and set sharing to "Anyone with the link (Viewer)".
 *   2. Open your browser DevTools Console (F12) and run:
 *        (function(u,k){var b=new TextEncoder().encode(u),m=new TextEncoder().encode(k),o=new Uint8Array(b.length);for(var i=0;i<b.length;i++)o[i]=b[i]^m[i%m.length];return btoa(String.fromCharCode.apply(null,o));})("YOUR_GOOGLE_DRIVE_URL", "sz-cv-gate")
 *   3. Paste the returned string into CV_ENCODED_URL below.
 */
(function () {
    "use strict";

    // XOR + Base64 encoded Google Drive CV link.
    var CV_ENCODED_URL = "Gw5ZEwUXSE4QFxoMSE0RQggGGABdGUIOWUsODRFKF1UcVCJeChkMURpXZCkBGg0HDjUgTko3NVQiNEZWFQwfFBQCEQgREkwPXhNLXg8ABgwdHQ==";
    var KEY_PARTS = ["sz", "cv", "gate"];

    function decodeUrl(encoded) {
        var key = KEY_PARTS.join("-");
        var bin = atob(encoded);
        var keyBytes = new TextEncoder().encode(key);
        var out = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) {
            out[i] = bin.charCodeAt(i) ^ keyBytes[i % keyBytes.length];
        }
        return new TextDecoder().decode(out);
    }

    document.addEventListener("DOMContentLoaded", function () {
        var trigger = document.getElementById("cvTrigger");
        var panel = document.getElementById("cvGatePanel");
        var closeBtn = document.getElementById("cvGateClose");
        var slider = document.getElementById("cvSlider");
        var sliderTrack = document.getElementById("cvSliderTrack");
        var statusText = document.getElementById("cvGateStatus");
        var resultArea = document.getElementById("cvGateResult");

        if (!trigger || !panel || !slider || !statusText || !resultArea) {
            return;
        }

        var unlocked = false;
        var startedLow = false;
        var trustedSteps = 0;
        var lastVal = 0;

        function updateTrackFill(val) {
            if (sliderTrack) {
                sliderTrack.style.setProperty("--cv-progress", val + "%");
            }
        }

        function resetGate() {
            unlocked = false;
            startedLow = false;
            trustedSteps = 0;
            lastVal = 0;
            slider.value = "0";
            slider.disabled = false;
            updateTrackFill(0);
            if (sliderTrack) {
                sliderTrack.classList.remove("unlocked");
                sliderTrack.hidden = false;
            }
            panel.classList.remove("unlocked");
            statusText.textContent = "Slide to the right to show CV link";
            resultArea.hidden = true;
            resultArea.innerHTML = "";
        }

        function unlockCv() {
            unlocked = true;
            slider.value = "100";
            slider.disabled = true;
            updateTrackFill(100);
            if (sliderTrack) {
                sliderTrack.classList.add("unlocked");
                sliderTrack.hidden = true;
            }
            panel.classList.add("unlocked");

            var url = decodeUrl(CV_ENCODED_URL);
            var isPlaceholder = url.indexOf("REPLACE_WITH_YOUR_CV_FILE_ID") !== -1;

            statusText.textContent = "CV link:";
            resultArea.innerHTML = "";

            var link = document.createElement("a");
            link.href = url;
            link.target = "_blank";
            link.rel = "noopener noreferrer nofollow";
            link.className = "cv-open-btn";
            link.innerHTML = '<i class="fas fa-file-pdf mr-1"></i> Open CV (Google Drive) <i class="fas fa-external-link-alt ml-1" style="font-size: 0.8em;"></i>';
            resultArea.appendChild(link);

            if (isPlaceholder) {
                var hint = document.createElement("span");
                hint.className = "cv-placeholder-hint";
                hint.textContent = " (placeholder URL — replace CV_ENCODED_URL in assets/js/cv-reveal.js)";
                resultArea.appendChild(hint);
            }

            resultArea.hidden = false;
        }

        trigger.addEventListener("click", function (event) {
            event.preventDefault();
            var willOpen = panel.hidden;
            panel.hidden = !willOpen;
            trigger.setAttribute("aria-expanded", String(willOpen));
            if (willOpen && !unlocked) {
                resetGate();
                slider.focus();
            }
        });

        if (closeBtn) {
            closeBtn.addEventListener("click", function () {
                panel.hidden = true;
                trigger.setAttribute("aria-expanded", "false");
            });
        }

        function markStartIfTrusted(event) {
            if (!unlocked && event.isTrusted && (parseInt(slider.value, 10) || 0) <= 15) {
                startedLow = true;
            }
        }

        slider.addEventListener("pointerdown", markStartIfTrusted);
        slider.addEventListener("touchstart", markStartIfTrusted, { passive: true });
        slider.addEventListener("keydown", markStartIfTrusted);

        slider.addEventListener("input", function (event) {
            if (unlocked) {
                return;
            }
            var val = parseInt(slider.value, 10) || 0;
            updateTrackFill(val);

            // Require genuine user-initiated events and progressive movement.
            if (!event.isTrusted) {
                return;
            }
            if (val <= 15) {
                startedLow = true;
            }
            if (startedLow && val > lastVal) {
                trustedSteps += 1;
            }
            lastVal = val;

            if (val >= 94 && startedLow && trustedSteps >= 2) {
                unlockCv();
            }
        });

        function snapBackIfIncomplete() {
            if (!unlocked && (parseInt(slider.value, 10) || 0) < 94) {
                startedLow = false;
                trustedSteps = 0;
                lastVal = 0;
                slider.value = "0";
                updateTrackFill(0);
            }
        }

        slider.addEventListener("change", snapBackIfIncomplete);
        slider.addEventListener("pointerup", snapBackIfIncomplete);
        slider.addEventListener("touchend", snapBackIfIncomplete);
    });
})();
