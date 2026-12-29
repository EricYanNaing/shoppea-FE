export type Address = {
  street: string
  city: string
  region: string
  postalCode: string
  country: string
}
export type Delivery = { phone: string; address: Address | null }
export type Contact = { name: string; email: string; currentPassword: string }
export type ProfileValues = Contact & Address & { phone: string }
