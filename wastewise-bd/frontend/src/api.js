import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({ baseURL: BASE, timeout: 30000 })

export const classifyWaste = (description) =>
  api.post('/classify', { description }).then(r => r.data)

export const queryPolicy = (question) =>
  api.post('/query', { question }).then(r => r.data)

export const uploadDocument = (file) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/upload-document', form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }).then(r => r.data)
}

export const getDisposalSites = () =>
  api.get('/disposal-sites').then(r => r.data)

export const getHealth = () =>
  api.get('/health').then(r => r.data)
