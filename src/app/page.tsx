import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function HomePage() {
  let products: Array<{
    id: string;
    name: string;
    description: string | null;
    price: number;
    stock: number;
  }> = [];

  try {
    const db = prisma as unknown as {
      product?: {
        findMany: (args: {
          orderBy: { createdAt: "desc" };
          take: number;
        }) => Promise<
          Array<{
            id: string;
            name: string;
            description?: string | null;
            price: number | string;
            stock?: number;
          }>
        >;
      };
    };

    if (db.product?.findMany) {
      const rows = await db.product.findMany({
        orderBy: { createdAt: "desc" },
        take: 12,
      });
      products = rows.map((p) => ({
        id: String(p.id),
        name: String(p.name),
        description: p.description ?? null,
        price: Number(p.price) || 0,
        stock: Number(p.stock ?? 0),
      }));
    }
  } catch {
    products = [];
  }

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-xl font-bold tracking-tight">
            My Store
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link
              href="/admin"
              className="rounded-md bg-neutral-900 px-3.5 py-2 font-medium text-white hover:bg-neutral-800"
            >
              Admin Panel
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Products</h1>
            <p className="mt-1 text-sm text-neutral-600">
              Supabase + Prisma connected storefront
            </p>
          </div>
          <Link
            href="/admin/products"
            className="text-sm font-medium text-neutral-700 underline hover:text-neutral-950"
          >
            Manage Products
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-white p-12 text-center">
            <p className="text-base font-medium text-neutral-800">
              No products found yet
            </p>
            <p className="mt-1 text-sm text-neutral-500">
              Add products from the Admin Products page or verify your Prisma
              `Product` model.
            </p>
            <Link
              href="/admin/products"
              className="mt-4 inline-block rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
            >
              Go to Products Manager
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-xl border bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-semibold">{product.name}</h2>
                    <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                      Stock: {product.stock}
                    </span>
                  </div>
                  {product.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-neutral-600">
                      {product.description}
                    </p>
                  )}
                </div>
                <div className="mt-5 flex items-center justify-between border-t pt-4">
                  <span className="text-lg font-bold">
                    ${product.price.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    className="rounded-md bg-neutral-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}