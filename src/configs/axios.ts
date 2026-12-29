import axios from 'axios'
import { apiBase } from './environment'
export const client = axios.create({ baseURL: apiBase, withCredentials: true, timeout: 12000 })
