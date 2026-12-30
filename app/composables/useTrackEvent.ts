type TrackEventParams = Record<string, string>

/**
 * Sends a GA4 event only when the visitor has accepted analytics.
 * Never pass personal data (name, email, message) as params.
 */
export function useTrackEvent() {
  const { prefs } = useConsentCookie()

  return (name: string, params: TrackEventParams = {}) => {
    if (!import.meta.client || !prefs.value.resolved || !prefs.value.analytics) return

    const { gtag } = window as Window & {
      gtag?: (command: 'event', name: string, params: TrackEventParams) => void
    }
    gtag?.('event', name, params)
  }
}
