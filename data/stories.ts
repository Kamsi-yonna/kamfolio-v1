// The project stories. Each one lives at /projects/slug, see pages/story.vue
export interface StoryImage {
    src: string
    alt: string
    width: number
    height: number
}

export interface StoryPart {
    heading: string
    text: string[]
    image?: StoryImage
}

export interface Story {
    slug: string
    name: string
    headline: string
    intro: string
    description: string
    facts: { label: string, value: string }[]
    liveSite: string
    code?: string
    share: string
    cover: StoryImage
    brief: { text: string[], quote?: string }
    decisions: StoryPart[]
    finished: StoryPart
}

export const stories: Story[] = [
    {
        slug: 'koru',
        name: 'KŌRU',
        headline: 'Six pots nobody ever made.',
        intro: 'KŌRU is a ceramic studio I made up. There’s no wheel and no kiln, just six objects, a home page and a page for each one. The hard part was keeping it quiet without making it boring.',
        description: 'How I designed and built KŌRU, a made-up ceramic studio, with pots that get thrown as you scroll.',
        facts: [
            { label: 'Type', value: 'Personal project' },
            { label: 'Year', value: '2026' },
            { label: 'My part', value: 'Design and build' },
            { label: 'Tools', value: 'Figma, Webflow, Nuxt, GSAP' }
        ],
        liveSite: 'https://koru-stoneware.netlify.app/',
        share: '/stories/koru-share.jpg',
        cover: { src: '/stories/koru-home.webp', alt: 'KŌRU home page, with a fluted vase and a tea bowl in soft sunlight', width: 1600, height: 1000 },
        brief: {
            text: [
                'The brief is a letter from the studio’s founder, who doesn’t exist either. No banners, no pop-ups, no sale badges. People should see the shape and the texture of a piece before anyone asks them to do anything.',
                'It also said how things should move: slowly, like putting a heavy cup down on wood. I kept going back to that line.'
            ],
            quote: 'It should feel like walking into a quiet, sunlit gallery space.'
        },
        decisions: [
            {
                heading: 'The first version was too short',
                text: [
                    'I followed the brief, and the home page came out calm, correct and over in no time. You got to the point and then you left. So I gave it more to walk through: an opening line that darkens as you read it, a shelf, the making of a pot and a look inside the kiln.'
                ]
            },
            {
                heading: 'Every pot is drawn to scale',
                text: [
                    'A photo and a price can’t tell you how big a bowl is. So all six pieces stand on one shelf with a ruler beside them, like an elevation drawing, only for pots. As you scroll, each one grows out of a lump of clay on the wheel while a thin line measures it.'
                ],
                image: { src: '/stories/koru-scale.webp', alt: 'Line drawings of the six KŌRU pots on one shelf, with a ruler beside them', width: 1600, height: 750 }
            },
            {
                heading: 'Show the slow part',
                text: [
                    'Handmade is easy to say. I wanted people to see the work, so the page goes through it in five steps, from wedging the clay to opening the kiln, and the photo changes as you read.'
                ],
                image: { src: '/stories/koru-process.webp', alt: 'The Throw step, with a photo of hands shaping wet clay on a wheel', width: 1600, height: 840 }
            },
            {
                heading: 'One dark room',
                text: [
                    'The whole site is linen and sand, except here. You look through the spy hole while a firing cools, and the pots inside shift a little when you move the mouse.'
                ],
                image: { src: '/stories/koru-kiln.webp', alt: 'The dark kiln section, with three pots in silhouette against an orange glow', width: 1600, height: 860 }
            },
            {
                heading: 'Webflow first, then Nuxt',
                text: [
                    'I drew it in Figma, built it in Webflow with the objects in a CMS, then moved it to Nuxt for the parts that needed code: the wheel, the slow scroll and the glaze that runs over the screen between pages.'
                ]
            }
        ],
        finished: {
            heading: 'The finished studio',
            text: [
                'You can open all six objects, turn the pots on the shelf and ask about the one you like. Then a small note tells you it’s not for sale. There was nothing to photograph, so I made the pictures in Gemini.'
            ],
            image: { src: '/stories/koru-phones.webp', alt: 'KŌRU on a phone: the home page, the Tōru Tea Bowl and the pots drawn to scale', width: 1600, height: 1000 }
        }
    },
    {
        slug: 'fold',
        name: 'FOLD',
        headline: 'A stationery shop that ships nothing.',
        intro: 'FOLD is a paper goods brand I made up. I wanted to take one idea all the way, from a brief to a shop you can walk around in, so I gave it a client, six products and a very strict grid.',
        description: 'How I designed and built FOLD, a made-up stationery brand, from the brief to a working shop.',
        facts: [
            { label: 'Type', value: 'Personal project' },
            { label: 'Year', value: '2026' },
            { label: 'My part', value: 'Design and build' },
            { label: 'Tools', value: 'Figma, Webflow, Nuxt, GSAP' }
        ],
        liveSite: 'https://fold-store.netlify.app/',
        code: 'https://github.com/Kamsi-yonna/fold-website',
        share: '/stories/fold-share.jpg',
        cover: { src: '/stories/fold-home.webp', alt: 'FOLD home page, with an open grid notebook and a brass pen', width: 1600, height: 1000 },
        brief: {
            text: [
                'Every project needs somebody to say no, so I had Gemini play the client. It wrote the brief, reviewed the designs and sent feedback, and I had to answer it like I would answer anyone.',
                'The customers were people who obsess over their desks: designers, architects, engineers, writers and students. The kind who notice when a line is one pixel off. One sentence in the brief became the test for everything. If something wasn’t sharp, calm or lined up, it came out.'
            ],
            quote: 'Sharp edges, calm paper tones, zero fluff, and everything lined up cleanly.'
        },
        decisions: [
            {
                heading: 'The page is a sheet of graph paper',
                text: [
                    'On desktop, the layout sits on a grid of 24-pixel squares, 60 across. Margins, columns and gaps are whole squares, the way you would set out a plan. That’s the architect in me. It’s also why nothing on the page looks slightly off.'
                ],
                image: { src: '/stories/fold-product.webp', alt: 'FOLD product page for the Lay-Flat Grid Notebook, with photos on the left and specs on the right', width: 1600, height: 1000 }
            },
            {
                heading: 'Facts before feelings',
                text: [
                    'People who care about paper want to know what it weighs. So the product page reads like a spec sheet. Size, weight and binding are open when you arrive, and the description is one tab away.'
                ]
            },
            {
                heading: 'Drawings that explain themselves',
                text: [
                    'Three things make the notebook good, and all three are hard to photograph. I used small drawings and made them move: ink runs along the paper, the stitched sections pulse, and the recycled board turns like a screw.'
                ],
                image: { src: '/stories/fold-ethos.webp', alt: 'Three line drawings that explain the paper, the binding and the cover', width: 1600, height: 676 }
            },
            {
                heading: 'Webflow first, then Nuxt',
                text: [
                    'I built the pages in Webflow to get the layout right, then moved them to Nuxt for the parts that need to think: the filters, the bag, the checkout and the slow scroll. Splitting it that way meant I never had to fight one tool to do the other one’s job.'
                ],
                image: { src: '/stories/fold-bag.webp', alt: 'The FOLD bag, open beside the Drafting Brass Pen', width: 1600, height: 1000 }
            }
        ],
        finished: {
            heading: 'The finished shop',
            text: [
                'You can filter the shelf, change the cover colour, fill a bag and check out. The order goes through, and then the site tells you the truth: nothing ships.'
            ],
            image: { src: '/stories/fold-phones.webp', alt: 'FOLD on a phone: the home page, a product and the bag', width: 1600, height: 1042 }
        }
    },
    {
        slug: 'ulo-obi',
        name: 'Ulo Obi',
        headline: 'A website for my own studio.',
        intro: 'Ulo Obi is my design studio in Lagos. The name is Igbo: ulo means house, and obi means heart. I design the spaces, so it made sense to design and build the website too.',
        description: 'How I designed and built the website for Ulo Obi, my architecture and interior design studio in Lagos.',
        facts: [
            { label: 'Type', value: 'My own studio' },
            { label: 'Year', value: '2026' },
            { label: 'My part', value: 'Design and build' },
            { label: 'Tools', value: 'Webflow, Nuxt' }
        ],
        liveSite: 'https://uloobi.com/',
        share: '/stories/ulo-obi-share.jpg',
        cover: { src: '/stories/ulo-obi-home.webp', alt: 'Ulo Obi home page, with a living room in cream and deep red', width: 1424, height: 690 },
        brief: {
            text: [
                'This time I was the client. The site had to show the work, say plainly what the studio does, and make it easy for someone with a space to get in touch.',
                'It started much smaller. While I worked on the real thing, the address held a single page with project images scattered down a very long scroll, so people could already see the work.'
            ]
        },
        decisions: [
            {
                heading: 'The rooms do the talking',
                text: [
                    'One cream, one deep wine red, and big pictures. The names of the projects only show when you hover, because I wanted people to look at the space before they read about it.'
                ],
                image: { src: '/stories/ulo-obi-portfolio.webp', alt: 'Ulo Obi portfolio page, with a terracotta screen facade and a dark kitchen', width: 1374, height: 800 }
            },
            {
                heading: 'Say what happens next',
                text: [
                    'Hiring a designer is strange if you’ve never done it. So the home page lays out how a project runs, in five steps, from the first conversation to handover.'
                ]
            },
            {
                heading: 'One way in',
                text: [
                    'At some point there were contact links everywhere. I cut them down to one button, Let’s Talk. It opens a short form, with a longer one for people who already know what they want.'
                ]
            },
            {
                heading: 'Webflow to Nuxt',
                text: [
                    'I designed and built every page in Webflow, then exported it, cleaned it up and split it into components in Nuxt. The animations came along as they were. The opening with the logo came after.'
                ]
            }
        ],
        finished: {
            heading: 'The finished site',
            text: [
                'Five pages, and one for every project, live since December 2026. It’s the one project where both of my jobs are in the same place.'
            ],
            image: { src: '/stories/ulo-obi-project.webp', alt: 'The Wine Catcher project page, a green wine shop with a window shaped like a bottle', width: 1374, height: 806 }
        }
    }
]
