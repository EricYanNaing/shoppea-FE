import type { StoreContact } from '@/types/store-contact'

const platforms = {
  FACEBOOK: ['Facebook', 'facebook.com', 'www.facebook.com', 'm.facebook.com'],
  MESSENGER: ['Messenger', 'm.me'],
  TELEGRAM: ['Telegram', 't.me'],
  LINE: ['LINE', 'line.me', 'lin.ee'],
  WHATSAPP: ['WhatsApp', 'wa.me'],
  INSTAGRAM: ['Instagram', 'instagram.com', 'www.instagram.com'],
}

export function contactLinks(contacts: StoreContact[] = []) {
  return contacts
    .flatMap((contact) => {
      if (!Object.hasOwn(platforms, contact.platform)) return []
      const [name, ...hosts] = platforms[contact.platform]
      let url: URL
      try {
        url = new URL(contact.url)
      } catch {
        return []
      }
      if (
        url.protocol !== 'https:' ||
        url.username ||
        url.password ||
        !hosts.includes(url.host) ||
        url.pathname === '/'
      )
        return []
      const profile = url.pathname.split('/').filter(Boolean).at(-1)
      const handle =
        profile && contact.platform !== 'LINE' && !url.search && !/^\d+$/.test(profile)
          ? '@' + profile
          : undefined
      return [{ ...contact, name, label: contact.displayName?.trim() || handle }]
    })
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary))
}
