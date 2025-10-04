"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import DashboardLayout from "@/components/layout/DashboardLayout";

const entrySchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  mood: z.string().optional(),
  tags: z.string().optional(),
});

type EntryForm = z.infer<typeof entrySchema>;

const moods = [
  { value: "happy", label: "Happy 😊" },
  { value: "sad", label: "Sad 😢" },
  { value: "excited", label: "Excited 🎉" },
  { value: "calm", label: "Calm 😌" },
  { value: "anxious", label: "Anxious 😰" },
  { value: "grateful", label: "Grateful 🙏" },
  { value: "frustrated", label: "Frustrated 😤" },
  { value: "content", label: "Content 😊" },
];

export default function NewEntryPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<EntryForm>({
    resolver: zodResolver(entrySchema),
  });

  const onSubmit = async (data: EntryForm) => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/entries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        reset();
        router.push("/dashboard");
      } else {
        const errorData = await response.json();
        setError(errorData.error || "Failed to create entry");
      }
    } catch (_error) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <div className="md:grid md:grid-cols-3 md:gap-6">
          <div className="md:col-span-1">
            <div className="px-4 sm:px-0">
              <h3 className="text-lg font-medium leading-6 text-gray-900">
                New Journal Entry
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                Capture your thoughts, experiences, and reflections.
              </p>
            </div>
          </div>

          <div className="mt-5 md:mt-0 md:col-span-2">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="shadow sm:rounded-md sm:overflow-hidden">
                <div className="px-4 py-5 bg-white space-y-6 sm:p-6">
                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                      {error}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="title"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Title
                    </label>
                    <div className="mt-1">
                      <input
                        {...register("title")}
                        type="text"
                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 mt-1 block w-full sm:text-sm border border-gray-300 rounded-md px-3 py-2 text-gray-900 placeholder-gray-400"
                        placeholder="What's on your mind?"
                      />
                      {errors.title && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.title.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="content"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Content
                    </label>
                    <div className="mt-1">
                      <textarea
                        {...register("content")}
                        rows={8}
                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 mt-1 block w-full sm:text-sm border border-gray-300 rounded-md px-3 py-2 text-gray-900 placeholder-gray-400"
                        placeholder="Write your thoughts here..."
                      />
                      {errors.content && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.content.message}
                        </p>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-gray-500">
                      Express yourself freely. Your thoughts are private and
                      secure.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="mood"
                      className="block text-sm font-medium text-gray-700"
                    >
                      How are you feeling?
                    </label>
                    <div className="mt-1">
                      <select
                        {...register("mood")}
                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 mt-1 block w-full sm:text-sm border border-gray-300 rounded-md px-3 py-2 text-gray-900"
                      >
                        <option value="" className="text-gray-500">
                          Select a mood (optional)
                        </option>
                        {moods.map((mood) => (
                          <option
                            key={mood.value}
                            value={mood.value}
                            className="text-gray-900"
                          >
                            {mood.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="tags"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Tags
                    </label>
                    <div className="mt-1">
                      <input
                        {...register("tags")}
                        type="text"
                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 mt-1 block w-full sm:text-sm border border-gray-300 rounded-md px-3 py-2 text-gray-900 placeholder-gray-400"
                        placeholder="work, travel, family (comma separated)"
                      />
                    </div>
                    <p className="mt-2 text-sm text-gray-500">
                      Add tags to help organize and find your entries later.
                    </p>
                  </div>
                </div>

                <div className="px-4 py-3 bg-gray-50 text-right sm:px-6 space-x-3">
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? "Saving..." : "Save Entry"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
