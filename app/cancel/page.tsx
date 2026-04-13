import Link from "next/link";

export default function CancelPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black p-6 text-white">
      <div className="w-full max-w-md rounded-2xl border border-gray-800 bg-gray-950 p-8 text-center">
        <h1 className="text-3xl font-bold">Payment canceled</h1>
        <p className="mt-4 text-gray-300">
          The checkout was canceled before payment completed.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded bg-white px-5 py-2 text-black"
        >
          Back to store
        </Link>
      </div>
    </main>
  );
}
