"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";

export function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/admin/products/${productId}?permanent=true`, {
        method: "DELETE",
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: { mode?: string };
        error?: { code?: string; message?: string };
      };

      // If linked to historical orders, fall back cleanly to safe archive
      if (res.status === 409 && json.error?.code === "PRODUCT_HAS_ORDERS") {
        const archiveRes = await fetch(`/api/v1/admin/products/${productId}`, {
          method: "DELETE",
        });
        const archiveJson = (await archiveRes.json()) as {
          ok?: boolean;
          error?: { message?: string };
        };
        if (!archiveRes.ok || !archiveJson.ok) {
          toast({
            title: "Could not remove product",
            description: archiveJson.error?.message ?? "Please try again.",
            variant: "error",
          });
          return;
        }
        toast({
          title: "Product archived",
          description: `"${productName}" has past orders, so it was safely archived instead of permanently deleted.`,
          variant: "info",
        });
        setOpen(false);
        router.refresh();
        return;
      }

      if (!res.ok || !json.ok) {
        toast({
          title: "Could not delete product",
          description: json.error?.message ?? "Please try again.",
          variant: "error",
        });
        return;
      }

      toast({
        title: "Product deleted",
        description: `"${productName}" has been removed.`,
        variant: "success",
      });
      setOpen(false);
      router.refresh();
    } catch {
      toast({
        title: "Network error",
        description: "Unable to delete the product right now.",
        variant: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Delete ${productName}`}
        className="inline-flex items-center gap-1 text-xs font-medium text-danger hover:underline cursor-pointer"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        Delete
      </button>

      <ConfirmDialog
        open={open}
        title="Delete product?"
        description={`Delete "${productName}"? If it has never been ordered, it will be removed permanently (along with its uploaded images). If linked to past orders, it will be safely archived instead.`}
        confirmLabel="Delete Product"
        variant="danger"
        isLoading={deleting}
        onConfirm={() => void handleDelete()}
        onClose={() => {
          if (!deleting) setOpen(false);
        }}
      />
    </>
  );
}
