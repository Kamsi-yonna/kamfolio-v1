// The live address. Shared links need the full address of their picture, so change it here if the site moves
export const siteUrl = 'https://kamfolio.netlify.app'

const defaults = {
  empty: {},

  meta: {
    title: 'Kamsiyonna Etiobi',
    description:
      "I'm Kamsiyonna, an architect and software engineer in Lagos. Here are the websites I've built, the studio I run, a few games and a lot of music.",
    image: '/share.jpg'
  }
}

type DefaultKeys = keyof typeof defaults

type DefaultValues = typeof defaults

export const useDefault = <K extends DefaultKeys>(defaultName: K): DefaultValues[K] => defaults[defaultName]
