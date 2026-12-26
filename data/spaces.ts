import type { WorkItem } from '~/components/Shared/WorkGallery.vue'

// The pictures on the Architecture page, in order. The first one is the widest in the mixed view.
// Every picture has a small copy with -small in its name, about 720 wide, that loads first
export const spaces: WorkItem[] = [
    {
        name: 'The Wine Catcher',
        note: 'Commercial, China, 2022',
        story: '/architecture/wine-catcher',
        image: { src: '/architecture/wine-catcher-front.webp', alt: 'The Wine Catcher, a green wine shop with a lit window in the shape of a bottle', width: 1600, height: 900 }
    },
    {
        name: 'Oakmont Apartments',
        note: 'Residential, Lagos, 2026',
        image: { src: '/architecture/oakmont-apartments.webp', alt: 'Apartment building behind a terracotta screen', width: 901, height: 1201 }
    },
    {
        name: 'Project Lewa-Iwe Kitchen',
        note: 'Residential, Lagos, 2022',
        image: { src: '/architecture/lewa-iwe-kitchen.webp', alt: 'Dark kitchen with a stone island and warm shelf lights', width: 1400, height: 788 }
    },
    {
        name: 'Project Elan',
        note: 'Residential, Canada, 2022',
        image: { src: '/architecture/project-elan.webp', alt: 'Bedroom that opens into a lit walk-in wardrobe', width: 1152, height: 1152 }
    },
    {
        name: 'Project Tropicana',
        note: 'Residential, Texas, 2024',
        image: { src: '/architecture/project-tropicana.webp', alt: 'House with timber frames around its windows and a wide car porch', width: 1400, height: 788 }
    },
    {
        name: 'Project BCL',
        note: 'Residential, Nigeria, 2026',
        image: { src: '/architecture/project-bcl-living.webp', alt: 'Pale living room with a dark red sofa and a stone table', width: 1280, height: 1704 }
    },
    {
        name: 'Project Elena',
        note: 'Residential, Maryland, 2024',
        image: { src: '/architecture/project-elena-blue.webp', alt: 'Blue kitchen with orange chairs and patterned tiles', width: 1400, height: 788 }
    },
    {
        name: 'Project Rona',
        note: 'Hospitality, 2020',
        image: { src: '/architecture/project-rona-villa.webp', alt: 'White villa that hangs over its garden', width: 1400, height: 788 }
    },
    {
        name: 'Project Lewa-Iwe II',
        note: 'Residential, Lagos, 2022',
        image: { src: '/architecture/lewa-iwe-bedroom.webp', alt: 'White bedroom with lit shelves between the wardrobes', width: 1280, height: 1280 }
    },
    {
        name: 'Project Kuch',
        note: 'Residential, Lagos, 2024',
        image: { src: '/architecture/project-kuch.webp', alt: 'Blue bed in a grey bedroom with round pictures of trees', width: 1280, height: 720 }
    },
    {
        name: 'The Wine Catcher',
        note: 'Commercial, China, 2022',
        story: '/architecture/wine-catcher',
        image: { src: '/architecture/wine-catcher-corner.webp', alt: 'The Wine Catcher from the corner, with the lit bottle wrapping around it', width: 1600, height: 900 }
    },
    {
        name: 'Project Elena',
        note: 'Residential, Maryland, 2024',
        image: { src: '/architecture/project-elena.webp', alt: 'Bright green kitchen with patterned tiles', width: 1080, height: 1350 }
    },
    {
        name: 'Project Lewa-Iwe',
        note: 'Residential, Lagos, 2022',
        image: { src: '/architecture/lewa-iwe-living.webp', alt: 'Living and dining room with marble-patterned walls', width: 1400, height: 1050 }
    },
    {
        name: 'Project M4',
        note: 'Residential, Texas, 2025',
        image: { src: '/architecture/project-m4.webp', alt: 'Two-storey house in brick and timber slats', width: 1400, height: 944 }
    },
    {
        name: 'Project BCL',
        note: 'Residential, Nigeria, 2026',
        image: { src: '/architecture/project-bcl-seat.webp', alt: 'White lounge chair beside a dark red sofa', width: 1283, height: 1283 }
    },
    {
        name: 'Project Tropicana',
        note: 'Residential, Texas, 2024',
        image: { src: '/architecture/project-tropicana-street.webp', alt: 'The Tropicana houses from the street, under a blue sky', width: 1400, height: 788 }
    },
    {
        name: 'Project Rona',
        note: 'Hospitality, 2020',
        image: { src: '/architecture/project-rona.webp', alt: 'White house lifted above a garden, at the end of a stone path', width: 1400, height: 788 }
    },
    {
        name: 'Texas Home Renovation',
        note: 'Residential, Texas, 2020',
        image: { src: '/architecture/texas-home.webp', alt: 'White timber house with a red front door', width: 1128, height: 634 }
    }
]
