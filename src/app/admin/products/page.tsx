import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function AdminProductsPage() {
  let products: Array<{
    id: string;
    name: string;
    price: number;
    stock: number;
  }> = [];

  try {
    const db = prisma as unknown as {
      product?: {
        findMany: (args: {
          orderBy: { createdAt: "desc" };
        }) => Promise<
          Array<{
            id: string;
            name: string;
            price: number | string;
            stock?: number;
          }>
        >;
      };
    };

    if (db.product?.findMany) {
      const rows = await db.product.findMany({
        orderBy: { createdAt: "desc" },
      });
      products = rows.map((p) => ({
        id: String(p.id),
        name: String(p.name),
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
          <div className="flex items-center gap-6">
            <Link
              href="/admin/products"
              className="text-xl font-bold tracking-tight"
            >
              Products Manager
            </Link>
            <nav className="flex items-center gap-4 text-sm text-neutral-600">
              <Link href="/admin" className="hover:text-neutral-950">
                Dashboard
              </Link>
              <Link href="/" className="hover:text-neutral-950">
                Storefront
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="overflow-hidden rounded-xl border bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-neutral-50 text-neutral-600">
              <tr>
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Price</th>
                <th className="px-6 py-3 font-medium">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-6 py-8 text-center text-neutral-500"
                  >
                    No products in database yet. Run `npx prisma studio` to add
                    sample rows.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-6 py-3.5 font-medium">{p.name}</td>
                    <td className="px-6 py-3.5">${p.price.toFixed(2)}</td>
                    <td className="px-6 py-3.5">{p.stock}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}