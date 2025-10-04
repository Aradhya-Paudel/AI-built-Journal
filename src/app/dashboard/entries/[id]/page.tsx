"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { ArrowLeftIcon, TrashIcon } from "@heroicons/react/24/outline";

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood?: string;
  tags?: string;
  createdAt: string;
  updatedAt: string;
}

export default function EntryDetailPage() {
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const params = useParams();
  const router = useRouter();

  const fetchEntry = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/entries/${params.id}`);

      if (response.ok) {
        const data = await response.json();
        setEntry(data);
      } else if (response.status === 404) {
        setError("Entry not found");
      } else {
        setError("Failed to load entry");
      }
    } catch (_error) {
      setError("An error occurred while loading the entry");
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    fetchEntry();
  }, [fetchEntry]);

  const handleDelete = async () => {
    if (
      !confirm(
        "Are you sure you want to delete this entry? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      setDeleteLoading(true);
      const response = await fetch(`/api/entries/${params.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.push("/dashboard/entries");
      } else {
        setError("Failed to delete entry");
      }
    } catch (_error) {
      setError("An error occurred while deleting the entry");
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="text-center">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
          <div className="mt-4">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-600 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <ArrowLeftIcon className="-ml-1 mr-2 h-5 w-5" />
              Go Back
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!entry) return null;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700"
          >
            <ArrowLeftIcon className="-ml-1 mr-1 h-5 w-5" />
            Back
          </button>
          <button
            onClick={handleDelete}
            disabled={deleteLoading}
            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <TrashIcon className="-ml-0.5 mr-2 h-4 w-4" />
            {deleteLoading ? "Deleting..." : "Delete"}
          </button>
        </div>

        {/* Entry Content */}
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  {entry.title}
                </h3>
                <div className="mt-1 flex items-center space-x-4 text-sm text-gray-500">
                  <time dateTime={entry.createdAt}>
                    Created{" "}
                    {format(
                      new Date(entry.createdAt),
                      "EEEE, MMMM d, yyyy \\a\\t h:mm a"
                    )}
                  </time>
                  {entry.createdAt !== entry.updatedAt && (
                    <span>
                      • Updated{" "}
                      {format(
                        new Date(entry.updatedAt),
                        "MMM d, yyyy \\a\\t h:mm a"
                      )}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Mood and Tags */}
            {(entry.mood || entry.tags) && (
              <div className="mt-4 flex items-center space-x-4">
                {entry.mood && (
                  <div className="flex items-center">
                    <span className="text-sm text-gray-500 mr-2">Mood:</span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 capitalize">
                      {entry.mood}
                    </span>
                  </div>
                )}
                {entry.tags && (
                  <div className="flex items-center">
                    <span className="text-sm text-gray-500 mr-2">Tags:</span>
                    <div className="flex flex-wrap gap-1">
                      {entry.tags.split(",").map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          #{tag.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="border-t border-gray-200">
            <div className="px-4 py-5 sm:p-6">
              <div className="prose max-w-none">
                <div className="whitespace-pre-wrap text-gray-900 leading-relaxed">
                  {entry.content}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Entry Stats */}
        <div className="mt-6 bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">
              Entry Details
            </h4>
            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Word Count
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {entry.content.trim().split(/\\s+/).length} words
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Character Count
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {entry.content.length} characters
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Date Created
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {format(new Date(entry.createdAt), "MMMM d, yyyy")}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Time Created
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {format(new Date(entry.createdAt), "h:mm a")}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
