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
