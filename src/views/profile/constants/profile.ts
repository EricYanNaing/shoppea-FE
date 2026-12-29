export const addressKeys = ['street', 'city', 'region', 'postalCode', 'country'] as const
export const deliveryKey = (id: string) => 'shoppea.delivery.' + id
