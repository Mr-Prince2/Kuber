"use client";

import { useRef, useEffect } from "react";
import { ScanLine, Loader2 } from "lucide-react";
import { toast } from "sonner";
import useFetch from "@/hooks/use-fetch";
import { scanReceipt } from "@/actions/transaction";

export function ReceiptScanner({ onScanComplete }) {
  const fileInputRef = useRef(null);

  const {
    loading: scanReceiptLoading,
    fn: scanReceiptFn,
    data: scannedData,
  } = useFetch(scanReceipt);

  const handleReceiptScan = async (file) => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Choose an image smaller than 5 MB");
      return;
    }

    await scanReceiptFn(file);
  };

  useEffect(() => {
    if (scannedData && !scanReceiptLoading) {
      onScanComplete(scannedData);
      toast.success("Receipt details filled in");
    }
  }, [scanReceiptLoading, scannedData]);

  return (
    <div>
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        capture="environment"
        aria-label="Upload receipt image"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleReceiptScan(file);
        }}
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={scanReceiptLoading}
        aria-busy={scanReceiptLoading}
        className="w-full rounded-xl border border-dashed border-primary/40 bg-accent/35 hover:bg-accent/60 transition-colors px-4 py-4 flex items-center justify-center gap-3 text-left disabled:opacity-60"
      >
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {scanReceiptLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : (
            <ScanLine className="h-5 w-5" aria-hidden="true" />
          )}
        </span>
        <div>
          <p className="text-sm font-medium text-foreground">
            {scanReceiptLoading ? "Reading receipt..." : "Scan a receipt"}
          </p>
          <p className="text-xs text-muted-foreground">
            Upload a photo (up to 5 MB) to auto-fill amount, date, and category
          </p>
        </div>
      </button>
    </div>
  );
}
