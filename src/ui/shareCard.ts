import { RiderProfile, Trait } from '../engine/riderProfile'
import { jerseyUrl } from './jersey'

interface CardText {
  youAre: string
  name: string
  traits: [Trait, string][]
  ftp: string
  site: string
}

const [WIDTH, HEIGHT] = [1080, 1350]

/** Draws the card as a PNG and saves it on the visitor's device. */
export const downloadCard = async (profile: RiderProfile, text: CardText) => {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext('2d')!
  const jersey = new Image()
  jersey.src = jerseyUrl(profile)
  await Promise.all([
    jersey.decode(),
    document.fonts.load('700 100px "Barlow Condensed"'),
    document.fonts.load('500 30px "Barlow"'),
  ])

  context.fillStyle = '#15181d'
  context.fillRect(0, 0, WIDTH, HEIGHT)
  context.fillStyle = '#23282f'
  context.fillRect(0, 0, WIDTH, 640)
  context.drawImage(jersey, 270, 40, 540, 567)

  context.fillStyle = '#b4bbc4'
  context.font = '500 40px Barlow'
  context.fillText(text.youAre, 80, 730)

  context.fillStyle = '#f4f2ec'
  let size = 150
  do {
    context.font = `700 ${size}px "Barlow Condensed"`
    size -= 4
  } while (context.measureText(text.name).width > WIDTH - 160)
  context.fillText(text.name, 80, 860)

  text.traits.forEach(([trait, label], index) => {
    const y = 950 + index * 72
    context.font = '500 36px Barlow'
    context.fillStyle = '#f4f2ec'
    context.fillText(label, 80, y)
    context.fillStyle = '#343b45'
    context.fillRect(320, y - 22, 560, 16)
    context.fillStyle = '#ffd21f'
    context.fillRect(320, y - 22, 560 * profile.shares[trait], 16)
    context.fillStyle = '#f4f2ec'
    context.textAlign = 'right'
    context.fillText(`${Math.round(profile.shares[trait] * 100)} %`, 1000, y)
    context.textAlign = 'left'
  })

  context.fillStyle = '#b4bbc4'
  context.font = '500 32px Barlow'
  context.fillText(text.ftp, 80, 1290)
  context.textAlign = 'right'
  context.fillText(text.site, 1000, 1290)

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png')
  )
  if (!blob) throw new Error('canvas export failed')
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'cycling-profile.png'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
