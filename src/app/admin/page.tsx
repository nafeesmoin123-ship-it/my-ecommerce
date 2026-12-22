import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  let totalRevenue = 0;
  let totalOrders = 0;
  let lowStockProducts: Array<{ id: string; name: string; stock: number }> = [];

  try {
    const db = prisma as unknown as {
      order?: {
        findMany: () => Promise<Array<{ total?: number | string }>>;
      };
      product?: {
        findMany: (args: {
          where: { stock: { lte: number } };
          orderBy: { stock: "asc" };
          take: number;
        }) => Promise<Array<{ id: string; name: string; stock: number }>>;
      };
    };

    if (db.order?.findMany) {
      const orders = await db.order.findMany();
      totalOrders = orders.length;
      totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    }

    if (db.product?.findMany) {
      lowStockProducts = await db.product.findMany({
        where: { stock: { lte: 5 } },
        orderBy: { stock: "asc" },
        take: 10,
      });
    }
  } catch {
    // Fallback when tables are empty or model names differ
  }

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="text-xl font-bold tracking-tight">
              Admin Dashboard
            </Link>
            <nav className="flex items-center gap-4 text-sm text-neutral-600">
              <Link href="/admin/products" className="hover:text-neutral-950">
                Products
              </Link>
              <Link href="/" className="hover:text-neutral-950">
                Storefront
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl space-y-8 px-6 py-10">
        <div className="grid gap-6 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-6 shadow-xs">
            <p className="text-sm text-neutral-500">Total Revenue</p>
            <p className="mt-2 text-3xl font-bold">
              ${totalRevenue.toFixed(2)}
            </p>
          </div>
          <div className="rounded-xl border bg-white p-6 shadow-xs">
            <p className="text-sm text-neutral-500">Orders</p>
            <p className="mt-2 text-3xl font-bold">{totalOrders}</p>
          </div>
          <div className="rounded-xl border bg-white p-6 shadow-xs">
            <p className="text-sm text-neutral-500">Low Stock Alerts</p>
            <p className="mt-2 text-3xl font-bold">{lowStockProducts.length}</p>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Low Stock Alerts (&lt;= 5)</h2>
            <Link
              href="/admin/products"
              className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800"
            >
              Manage Products
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-neutral-500">
              No low stock alerts right now.
            </p>
          ) : (
            <ul className="divide-y">
              {lowStockProducts.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <span className="font-medium">{item.name}</span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                    {item.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}