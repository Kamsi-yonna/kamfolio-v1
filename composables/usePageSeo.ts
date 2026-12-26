interface PageSeo {
    title?: string
    description?: string
    // A picture of 1200 x 630 in the public folder
    image?: string
}

// The title and description for Google, and the card that shows when the page is shared
export const usePageSeo = (page: PageSeo = {}) => {
    const { title, description, image } = { ...useDefault('meta'), ...page }
    const route = useRoute()
    const picture = siteUrl + image

    useSeoMeta({
        title,
        description,
        ogTitle: title,
        ogDescription: description,
        ogType: 'website',
        ogSiteName: 'Kamsiyonna Etiobi',
        ogUrl: siteUrl + route.path,
        ogImage: picture,
        ogImageWidth: 1200,
        ogImageHeight: 630,
        ogImageAlt: title,
        twitterCard: 'summary_large_image',
        twitterImage: picture
    })
}
