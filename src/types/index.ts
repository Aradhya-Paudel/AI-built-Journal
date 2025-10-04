import { User as PrismaUser, JournalEntry as PrismaJournalEntry } from '@prisma/client'

export type User = PrismaUser

export type JournalEntry = PrismaJournalEntry

export interface CreateEntryData {
  title: string
  content: string
  mood?: string
  tags?: string
}

export type UpdateEntryData = Partial<CreateEntryData>

export interface EntrySearchParams {
  page?: number
  limit?: number
  search?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface ApiError {
  error: string
  details?: unknown
}
