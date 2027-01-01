(function () {
    const script = document.currentScript;

    if (!script) return;

    const projectToken = script.dataset.projectToken;
    const apiHost = script.dataset.apiHost || 'https://eu.i.posthog.com';

    const banner = document.getElementById('cookie-consent');
    const acceptButton = document.getElementById('cookie-consent-accept');
    const rejectButton = document.getElementById('cookie-consent-reject');

    if (!projectToken || !banner || !acceptButton || !rejectButton) {
        return;
    }

    // PostHog's browser SDK loader.
    !function (t, e) {
        var o, n, p, r;

        e.__SV || (
            window.posthog = e,
            e._i = [],
            e.init = function (i, s, a) {
                function g(t, e) {
                    var o = e.split('.');
                    if (o.length === 2) {
                        t = t[o[0]];
                        e = o[1];
                    }
                    t[e] = function () {
                        t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
                    };
                }

                p = t.createElement('script');
                p.type = 'text/javascript';
                p.crossOrigin = 'anonymous';
                p.async = true;
                p.src = s.api_host.replace('.i.posthog.com', '-assets.i.posthog.com') + '/static/array.js';

                r = t.getElementsByTagName('script')[0];
                r.parentNode.insertBefore(p, r);

                var u = e;

                if (typeof a !== 'undefined') {
                    u = e[a] = [];
                } else {
                    a = 'posthog';
                }

                u.people = u.people || [];

                o = (
                    'init capture register register_once unregister getFeatureFlag ' +
                    'getFeatureFlagResult isFeatureEnabled reloadFeatureFlags ' +
                    'getSurveys getActiveMatchingSurveys getNextSurveyStep ' +
                    'identify alias setPersonProperties group resetGroups ' +
                    'setPersonPropertiesForFlags resetPersonPropertiesForFlags ' +
                    'on opt_in_capturing opt_out_capturing ' +
                    'get_explicit_consent_status clear_opt_in_out_capturing'
                ).split(' ');

                for (n = 0; n < o.length; n++) {
                    g(u, o[n]);
                }

                e._i.push([i, s, a]);
            },
            e.__SV = 1
        );
    }(document, window.posthog || []);

    window.posthog.init(projectToken, {
        api_host: apiHost,
        defaults: '2026-08-30',
        cookieless_mode: 'on_reject',

        // We capture pageviews manually after consent is known.
        capture_pageview: false,

        // Automatically capture interactions after consent.
        autocapture: true,

        loaded: function (posthog) {
            const consentStatus = posthog.get_explicit_consent_status();

            if (consentStatus === 'pending') {
                banner.hidden = false;
                return;
            }

            // The visitor has already made a choice on a previous visit.
            posthog.capture('$pageview');
        },
    });

    acceptButton.addEventListener('click', function () {
        window.posthog.opt_in_capturing();

        banner.hidden = true;

        // Record the page where consent was granted.
        window.posthog.capture('$pageview');
    });

    rejectButton.addEventListener('click', function () {
        window.posthog.opt_out_capturing();

        banner.hidden = true;

        // PostHog records this in cookieless mode.
        window.posthog.capture('$pageview');
    });
})();
