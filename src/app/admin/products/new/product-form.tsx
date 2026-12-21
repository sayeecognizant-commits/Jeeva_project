"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Upload } from "lucide-react";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { slugify } from "@/lib/utils/slug";
import type { CategorySummary } from "@/types/domain";

export function NewProductForm({ categories }: { categories: CategorySummary[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [sku, setSku] = React.useState("");
  const [categoryId, setCategoryId] = React.useState(categories[0]?.id ?? "");
  const [shortDescription, setShortDescription] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [priceRupees, setPriceRupees] = React.useState("2499");
  const [compareAtRupees, setCompareAtRupees] = React.useState("");
  const [collectionTag, setCollectionTag] = React.useState("");
  const [isFeatured, setIsFeatured] = React.useState(false);
  const [isBestSeller, setIsBestSeller] = React.useState(false);
  const [isNewArrival, setIsNewArrival] = React.useState(true);
  const [imageUrl, setImageUrl] = React.useState("");
  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const [variants, setVariants] = React.useState([
    { sku: "", title: "Standard", priceRupees: "2499", quantityOnHand: "25" },
  ]);

  const compressAndConvertImage = async (file: File): Promise<File> => {
    const lowerName = file.name.toLowerCase();
    const lowerType = file.type.toLowerCase();
    const isHeic =
      lowerType.includes("heic") ||
      lowerType.includes("heif") ||
      lowerName.endsWith(".heic") ||
      lowerName.endsWith(".heif");
    const needsResize = file.size > 2.5 * 1024 * 1024;

    if (!isHeic && !needsResize) return file;

    // Decode via Image object (Safari on macOS decodes HEIC natively; oversized Mac Retina PNGs shrink fast).
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new window.Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("BROWSER_CANNOT_DECODE"));
        el.src = objectUrl;
      });

      const maxEdge = 1800;
      const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const width = Math.max(1, Math.round((img.naturalWidth || maxEdge) * scale));
      const height = Math.max(1, Math.round((img.naturalHeight || maxEdge) * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("CANVAS_UNAVAILABLE");
      ctx.drawImage(img, 0, 0, width, height);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.86)
      );
      if (!blob) throw new Error("ENCODE_FAILED");

      const baseName = file.name.replace(/\.[^.]+$/, "") || "product-image";
      return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const rawFile = input.files?.[0];
    if (!rawFile) return;

    setUploading(true);
    let stage = "preparing image";

    try {
      let fileToUpload = rawFile;
      try {
        fileToUpload = await compressAndConvertImage(rawFile);
      } catch {
        const isHeic =
          rawFile.type.toLowerCase().includes("heic") ||
          rawFile.type.toLowerCase().includes("heif") ||
          rawFile.name.toLowerCase().endsWith(".heic") ||
          rawFile.name.toLowerCase().endsWith(".heif");
        if (isHeic) {
          toast({
            title: "HEIC format not supported by this browser",
            description:
              "Export the photo as JPG, PNG, or WebP (or open in Safari on Mac) and try again.",
            variant: "error",
          });
          return;
        }
      }

      if (fileToUpload.size > 5 * 1024 * 1024) {
        toast({
          title: "Image too large",
          description: "Please upload an image under 5 MB.",
          variant: "error",
        });
        return;
      }

      // Step 1: Request a short-lived signed upload URL (tiny JSON, bypasses Worker FormData buffering)
      stage = "requesting upload permission";
      const signController = new AbortController();
      const signTimer = window.setTimeout(() => signController.abort(), 15_000);
      let signRes: Response;
      try {
        signRes = await fetch("/api/v1/admin/uploads/signed-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bucket: "products",
            fileName: fileToUpload.name || "product.jpg",
            contentType: fileToUpload.type || "",
            sizeBytes: fileToUpload.size,
          }),
          signal: signController.signal,
        });
      } finally {
        window.clearTimeout(signTimer);
      }

      const signText = await signRes.text();
      let signJson: {
        ok?: boolean;
        data?: { signedUrl: string; contentType: string; publicUrl: string };
        error?: { message?: string };
      } = {};
      try {
        signJson = JSON.parse(signText);
      } catch {
        toast({
          title: `Upload setup failed (${signRes.status})`,
          description: "Could not initialize upload URL. Please try again.",
          variant: "error",
        });
        return;
      }

      if (!signRes.ok || !signJson.ok || !signJson.data) {
        toast({
          title: "Upload setup failed",
          description: signJson.error?.message ?? `Server responded with HTTP ${signRes.status}.`,
          variant: "error",
        });
        return;
      }

      // Step 2: Upload binary DIRECTLY from browser to Supabase Storage (fast & reliable on Mac/Safari/Windows)
      stage = "uploading directly to storage";
      const putController = new AbortController();
      const putTimer = window.setTimeout(() => putController.abort(), 45_000);
      let putRes: Response;
      try {
        putRes = await fetch(signJson.data.signedUrl, {
          method: "PUT",
          headers: {
            "Content-Type": signJson.data.contentType,
            "x-upsert": "false",
          },
          body: fileToUpload,
          signal: putController.signal,
        });
      } finally {
        window.clearTimeout(putTimer);
      }

      if (!putRes.ok) {
        const errText = await putRes.text().catch(() => "");
        toast({
          title: `Storage upload failed (${putRes.status})`,
          description: errText ? errText.slice(0, 140) : "Supabase Storage rejected the upload.",
          variant: "error",
        });
        return;
      }

      setImageUrl(signJson.data.publicUrl);
      toast({ title: "Image uploaded to Supabase Storage", variant: "success" });
    } catch (err) {
      const isTimeout = err instanceof DOMException && err.name === "AbortError";
      toast({
        title: isTimeout ? "Upload timed out" : "Upload failed",
        description: isTimeout
          ? `Timed out while ${stage}. Check your connection or try a smaller JPG.`
          : `Failed while ${stage}. Please check your connection and try again.`,
        variant: "error",
      });
    } finally {
      input.value = "";
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sellingPrice = Number(priceRupees);
    const mrpPrice = compareAtRupees ? Number(compareAtRupees) : null;
    if (mrpPrice !== null && mrpPrice < sellingPrice) {
      toast({
        title: "Invalid MRP price",
        description:
          "Original / MRP price must be greater than or equal to the selling price, or leave it blank.",
        variant: "error",
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        slug: slug || slugify(name),
        sku,
        categoryId: categoryId || null,
        shortDescription,
        description,
        priceRupees: Number(priceRupees),
        compareAtPriceRupees: compareAtRupees ? Number(compareAtRupees) : null,
        collectionTag: collectionTag || null,
        isActive: true,
        isFeatured,
        isBestSeller,
        isNewArrival,
        variants: variants.map((v, idx) => ({
          sku: v.sku || `${sku}-${idx + 1}`,
          title: v.title,
          priceRupees: Number(v.priceRupees || priceRupees),
          quantityOnHand: Number(v.quantityOnHand || 0),
          sortOrder: idx,
        })),
        images: imageUrl
          ? [{ url: imageUrl, altText: name, isPrimary: true, sortOrder: 0 }]
          : [],
      };

      const res = await fetch("/api/v1/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; error?: { message?: string } };
      if (!res.ok || !json.ok) {
        toast({ title: "Could not create product", description: json.error?.message, variant: "error" });
        return;
      }
      toast({ title: "Product created", variant: "success" });
      router.push("/admin/products");
      router.refresh();
    } catch {
      toast({ title: "Network error", variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-[2px] border border-border bg-surface p-6 space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
          Basic Details
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Product Name"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slug) setSlug(slugify(e.target.value));
            }}
            placeholder="Halo Aluminum Phone Stand"
          />
          <Input
            label="URL Slug"
            required
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            placeholder="halo-aluminum-phone-stand"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="SKU" required value={sku} onChange={(e) => setSku(e.target.value.toUpperCase())} placeholder="CRF-DSK-009" />
          <Select label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Uncategorized</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
          <Input label="Series / Collection" value={collectionTag} onChange={(e) => setCollectionTag(e.target.value)} placeholder="Monolith" />
        </div>
        <Input label="Short Description" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} />
        <Textarea label="Full Description" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>

      <div className="rounded-[2px] border border-border bg-surface p-6 space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
          Pricing (INR) &amp; Media
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Selling Price (₹)"
            type="number"
            required
            min="0"
            value={priceRupees}
            onChange={(e) => setPriceRupees(e.target.value)}
            hint="Enter 0 for enquiry-only items (shown as Price on Request)."
          />
          <Input
            label="Original / MRP Price (₹, Optional)"
            type="number"
            min="0"
            value={compareAtRupees}
            onChange={(e) => setCompareAtRupees(e.target.value)}
            hint="Leave blank, or enter a value ≥ selling price to show a discount badge."
          />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1">
            <Input
              label="Primary Image URL (or upload to Supabase Storage)"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <label
            className={`inline-flex h-11 items-center gap-2 rounded-[2px] border border-border-strong bg-canvas px-4 text-xs font-medium text-ink transition-colors ${
              uploading ? "cursor-wait opacity-60" : "cursor-pointer hover:bg-surface-subtle"
            }`}
          >
            <Upload className="h-4 w-4" />
            {uploading ? "Uploading..." : "Upload File"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif"
              disabled={uploading}
              className="sr-only"
              onChange={handleImageUpload}
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-6 pt-2 text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-ink" /> Featured
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={isBestSeller} onChange={(e) => setIsBestSeller(e.target.checked)} className="accent-ink" /> Best Seller
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={isNewArrival} onChange={(e) => setIsNewArrival(e.target.checked)} className="accent-ink" /> New Arrival
          </label>
        </div>
      </div>

      <div className="rounded-[2px] border border-border bg-surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
            Variants &amp; Inventory
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setVariants((prev) => [
                ...prev,
                { sku: "", title: "", priceRupees, quantityOnHand: "10" },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Variant
          </Button>
        </div>
        <div className="space-y-3">
          {variants.map((v, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end border-b border-border pb-3 last:border-b-0">
              <div className="sm:col-span-4">
                <Input
                  label="Variant Title"
                  required
                  value={v.title}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, title: e.target.value } : row))
                    )
                  }
                  placeholder="Obsidian Black"
                />
              </div>
              <div className="sm:col-span-3">
                <Input
                  label="Variant SKU"
                  value={v.sku}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, sku: e.target.value.toUpperCase() } : row))
                    )
                  }
                  placeholder={`${sku || "SKU"}-${idx + 1}`}
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Price (₹)"
                  type="number"
                  value={v.priceRupees}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, priceRupees: e.target.value } : row))
                    )
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Stock"
                  type="number"
                  min="0"
                  value={v.quantityOnHand}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, quantityOnHand: e.target.value } : row))
                    )
                  }
                />
              </div>
              <div className="sm:col-span-1">
                {variants.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove variant"
                    onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="h-4 w-4 text-danger" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="lg" isLoading={saving}>
          Create Product
        </Button>
      </div>
    </form>
  );
}
