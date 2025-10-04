import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import DashboardLayout from '@/components/layout/DashboardLayout'
import Link from 'next/link'
import { format } from 'date-fns'
import { PlusIcon, BookOpenIcon, CalendarIcon } from '@heroicons/react/24/outline'

export default async function DashboardPage() {
  const session = await auth()
  
  if (!session?.user?.id) {
    return null
  }

  // Get recent entries
  const recentEntries = await prisma.journalEntry.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 5,
  })

  // Get stats
  const totalEntries = await prisma.journalEntry.count({
    where: { userId: session.user.id },
  })

  const thisWeekEntries = await prisma.journalEntry.count({
    where: {
      userId: session.user.id,
      createdAt: {
        gte: new Date(new Date().setDate(new Date().getDate() - 7)),
      },
    },
  })

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {session.user.name}!
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <BookOpenIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Entries
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {totalEntries}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CalendarIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      This Week
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {thisWeekEntries}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <PlusIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Quick Action
                    </dt>
                    <dd className="mt-1">
                      <Link
                        href="/dashboard/new"
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                      >
                        Write new entry
                      </Link>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Entries */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <div className="px-4 py-5 sm:px-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Recent Entries
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                  Your latest journal entries
                </p>
              </div>
              <Link
                href="/dashboard/entries"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
              >
                View all entries
              </Link>
            </div>
          </div>
          
          {recentEntries.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <BookOpenIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No entries yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by creating your first journal entry.
              </p>
              <div className="mt-6">
                <Link
                  href="/dashboard/new"
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <PlusIcon className="-ml-1 mr-2 h-5 w-5" />
                  New Entry
                </Link>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {recentEntries.map((entry) => (
                <li key={entry.id}>
                  <Link
                    href={`/dashboard/entries/${entry.id}`}
                    className="block hover:bg-gray-50 px-4 py-4 sm:px-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-indigo-600 truncate">
                          {entry.title}
                        </p>
                        <p className="mt-1 text-sm text-gray-600 line-clamp-2">
                          {entry.content}
                        </p>
                        <div className="mt-2 flex items-center text-xs text-gray-500">
                          <time dateTime={entry.createdAt.toISOString()}>
                            {format(entry.createdAt, 'MMM d, yyyy \\a\\t h:mm a')}
                          </time>
                          {entry.mood && (
                            <>
                              <span className="mx-2">•</span>
                              <span className="capitalize">{entry.mood}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}