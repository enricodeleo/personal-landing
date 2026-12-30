export const useSiteMeta = () => {
  const config = useRuntimeConfig()
  const siteUrl = (config.public.siteUrl || 'https://enricodeleo.com').replace(/\/$/, '')

  return {
    siteUrl,
    siteName: 'Enrico Deleo',
    personGivenName: 'Enrico',
    personFamilyName: 'Deleo',
    siteLocale: 'it_IT',
    siteLanguage: 'it-IT',
    siteDescription: 'Fractional CTO & AI Solutions Architect. AI pragmatica, LLM, cloud e product strategy per accelerare business, prodotti e time-to-market.',
    ogImage: `${siteUrl}/fb-image.jpg`,
    profileImage: `${siteUrl}/enricodeleo.jpg`,
    sameAs: [
      'https://blog.enricodeleo.com#/schema/person/enrico-deleo',
      'https://www.linkedin.com/in/enricodeleo',
      'https://x.com/errikodotit',
      'https://www.threads.com/@enricodeleo',
      'https://www.facebook.com/therealenricodeleo',
      'https://blog.enricodeleo.com',
      'https://github.com/enricodeleo',
      'https://www.behance.net/lysergic',
      'https://www.instagram.com/enricodeleo/',
      'https://www.twitch.tv/enricodeleo',
      'https://www.youtube.com/c/EnricoDeleoOfficial',
    ],
    worksFor: [
      { '@type': 'Organization', name: 'Traction Group', url: 'https://www.tractiongroup.it/' },
      { '@type': 'Organization', name: 'AutoCust', url: 'https://www.autocust.it/' },
    ],
    subjectOf: [
      {
        '@type': 'ScholarlyArticle',
        '@id': 'https://doi.org/10.7433/s131.2026.12',
        headline: 'Born Ready, not born governed: AI Readiness and the governance challenge of AI-native firms',
        url: 'https://doi.org/10.7433/s131.2026.12',
        datePublished: '2026-12-29',
        inLanguage: 'en',
        author: [
          { '@type': 'Person', name: 'Maria Cristina Longo' },
          { '@type': 'Person', name: 'Rosario Faraci' },
        ],
        isPartOf: { '@type': 'Periodical', name: 'Sinergie Italian Journal of Management' },
      },
    ],
  }
}
