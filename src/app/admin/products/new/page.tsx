import { getCategories } from "@/services/catalog.service";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { NewProductForm } from "./product-form";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const { items: categories } = await getCategories();

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Admin", href: "/admin" },
          { label: "Products", href: "/admin/products" },
          { label: "New Product" },
        ]}
      />
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Create Product</h1>
      <NewProductForm categories={categories} />
    </div>
  );
}
