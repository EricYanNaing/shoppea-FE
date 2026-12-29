import { useMutation } from '@tanstack/react-query'
import { registerAccount } from '../api/registerApi'
export const useRegister = () => useMutation({ mutationFn: registerAccount })
