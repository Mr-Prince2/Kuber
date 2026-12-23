"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  MoreHorizontal,
  Trash,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Clock,
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { BarLoader } from "react-spinners";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { cn, formatCurrency } from "@/lib/utils";
import { categoryColors } from "@/data/categories";
import { bulkDeleteTransactions } from "@/actions/account";
import useFetch from "@/hooks/use-fetch";

const ITEMS_PER_PAGE = 10;

const RECURRING_INTERVALS = {
  DAILY: "Daily",
  WEEKLY: "Weekly",
  MONTHLY: "Monthly",
  YEARLY: "Yearly",
};

export function TransactionTable({ transactions, currency }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortConfig, setSortConfig] = useState({ field: "date", direction: "desc" });
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [recurringFilter, setRecurringFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const router = useRouter();

  const filteredAndSortedTransactions = useMemo(() => {
    let result = [...transactions];

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(
        (t) =>
          t.description?.toLowerCase().includes(lower) ||
          t.category?.toLowerCase().includes(lower)
      );
    }
    if (typeFilter !== "ALL") result = result.filter((t) => t.type === typeFilter);
    if (recurringFilter !== "ALL") {
      result = result.filter((t) =>
        recurringFilter === "recurring" ? t.isRecurring : !t.isRecurring
      );
    }

    result.sort((a, b) => {
      let comparison = 0;
      if (sortConfig.field === "date") comparison = new Date(a.date) - new Date(b.date);
      else if (sortConfig.field === "amount") comparison = a.amount - b.amount;
      else if (sortConfig.field === "category")
        comparison = a.category.localeCompare(b.category);
      return sortConfig.direction === "asc" ? comparison : -comparison;
    });

    return result;
  }, [transactions, searchTerm, typeFilter, recurringFilter, sortConfig]);

  const totalPages = Math.ceil(filteredAndSortedTransactions.length / ITEMS_PER_PAGE);
  const paginatedTransactions = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedTransactions.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredAndSortedTransactions, currentPage]);

  const {
    loading: deleteLoading,
    fn: deleteFn,
    data: deleted,
  } = useFetch(bulkDeleteTransactions);

  const handleBulkDelete = async () => {
    if (
      window.confirm(
        `Delete ${selectedIds.length} selected ${selectedIds.length === 1 ? "transaction" : "transactions"}?`
      )
    ) {
      await deleteFn(selectedIds);
    }
  };

  useEffect(() => {
    if (deleted?.success) {
      toast.success("Transactions deleted");
      setSelectedIds([]);
    }
  }, [deleted]);

  const handleClearFilters = () => {
    setSearchTerm("");
    setTypeFilter("ALL");
    setRecurringFilter("ALL");
    setCurrentPage(1);
  };

  const toggleSelectAll = () => {
    setSelectedIds(
      selectedIds.length === paginatedTransactions.length
        ? []
        : paginatedTransactions.map((t) => t.id)
    );
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const hasFilters = searchTerm || typeFilter !== "ALL" || recurringFilter !== "ALL";
  const allOnPageSelected =
    selectedIds.length === paginatedTransactions.length &&
    paginatedTransactions.length > 0;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="surface-card p-3 sm:p-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search transactions"
            placeholder="Search description or category..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-9 h-10 sm:h-9 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <Select
            value={typeFilter}
            onValueChange={(v) => {
              setTypeFilter(v);
              setCurrentPage(1);
            }}
          >
            <SelectTrigger
              aria-label="Filter by transaction type"
              className="w-full sm:w-[125px] h-10 sm:h-9 rounded-lg"
            >
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All types</SelectItem>
              <SelectItem value="INCOME">Income</SelectItem>
              <SelectItem value="EXPENSE">Expense</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={recurringFilter}
            onValueChange={(v) => {
              setRecurringFilter(v);
              setCurrentPage(1);
            }}
          >
            <SelectTrigger
              aria-label="Filter by schedule"
              className="w-full sm:w-[135px] h-10 sm:h-9 rounded-lg"
            >
              <SelectValue placeholder="Schedule" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All schedules</SelectItem>
              <SelectItem value="recurring">Recurring</SelectItem>
              <SelectItem value="non-recurring">One-time</SelectItem>
            </SelectContent>
          </Select>

          {selectedIds.length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkDelete}
              className="col-span-2 sm:col-span-1 rounded-lg h-10 sm:h-9"
            >
              <Trash className="h-4 w-4 mr-1.5" aria-hidden="true" />
              Delete ({selectedIds.length})
            </Button>
          )}

          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              aria-label="Clear filters"
              onClick={handleClearFilters}
              className="col-span-2 sm:col-span-1 text-muted-foreground hover:text-foreground h-9"
            >
              <X className="h-4 w-4 mr-1" aria-hidden="true" />
              <span className="sm:sr-only">Clear filters</span>
            </Button>
          )}
        </div>
      </div>

      {/* Ledger Container */}
      <div className="surface-card overflow-hidden relative">
        {deleteLoading && (
          <div
            role="status"
            aria-label="Deleting transactions"
            className="absolute inset-0 z-50 bg-background/70 backdrop-blur-[1px] flex flex-col items-center justify-center gap-3"
          >
            <BarLoader width={180} color="hsl(var(--primary))" />
            <p className="text-xs font-medium text-muted-foreground">
              Updating ledger...
            </p>
          </div>
        )}

        {/* Mobile Card List (< md) */}
        <div className="md:hidden">
          {paginatedTransactions.length > 0 && (
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-muted/45 border-b border-border/70">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground cursor-pointer">
                <Checkbox
                  aria-label="Select all transactions on this page"
                  onCheckedChange={toggleSelectAll}
                  checked={allOnPageSelected}
                />
                Select page
              </label>

              <Select
                value={`${sortConfig.field}:${sortConfig.direction}`}
                onValueChange={(val) => {
                  const [field, direction] = val.split(":");
                  setSortConfig({ field, direction });
                }}
              >
                <SelectTrigger
                  aria-label="Sort transactions"
                  className="h-8 w-[145px] text-xs rounded-lg bg-card"
                >
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date:desc">Newest first</SelectItem>
                  <SelectItem value="date:asc">Oldest first</SelectItem>
                  <SelectItem value="amount:desc">Highest amount</SelectItem>
                  <SelectItem value="amount:asc">Lowest amount</SelectItem>
                  <SelectItem value="category:asc">Category A–Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {paginatedTransactions.length === 0 ? (
            <div className="py-12 px-4 text-center text-sm text-muted-foreground">
              {hasFilters
                ? "No transactions match your current filters."
                : "No transactions recorded yet."}
            </div>
          ) : (
            <ul className="divide-y divide-border/60">
              {paginatedTransactions.map((t) => {
                const txLabel = t.description || t.category || "transaction";
                const isExpense = t.type === "EXPENSE";
                return (
                  <li key={t.id} className="p-4 flex items-start gap-3">
                    <Checkbox
                      className="mt-1"
                      aria-label={`Select ${txLabel} on ${format(new Date(t.date), "MMM d, yyyy")}`}
                      checked={selectedIds.includes(t.id)}
                      onCheckedChange={() => toggleSelectOne(t.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-foreground truncate">
                          {t.description || "Untitled"}
                        </p>
                        <span
                          className={cn(
                            "text-sm font-semibold tabular-nums shrink-0",
                            isExpense ? "text-foreground" : "text-income"
                          )}
                        >
                          <span className="sr-only">
                            {isExpense ? "Expense: " : "Income: "}
                          </span>
                          {isExpense ? "-" : "+"}
                          {formatCurrency(t.amount, currency)}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5 capitalize">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: categoryColors[t.category] }}
                          />
                          {t.category}
                        </span>
                        <span className="tabular-nums">
                          {format(new Date(t.date), "MMM d, yyyy")}
                        </span>
                        {t.isRecurring && (
                          <Badge
                            variant="secondary"
                            className="bg-accent text-accent-foreground gap-1 font-medium text-[11px] px-1.5 py-0"
                          >
                            <RefreshCw className="h-2.5 w-2.5" aria-hidden="true" />
                            {RECURRING_INTERVALS[t.recurringInterval]}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Actions for ${txLabel}`}
                          className="h-9 w-9 shrink-0 -mr-2 text-muted-foreground"
                        >
                          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-36 rounded-xl">
                        <DropdownMenuItem
                          onClick={() =>
                            router.push(`/transaction/create?edit=${t.id}`)
                          }
                        >
                          Edit entry
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => deleteFn([t.id])}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <Table>
            <TableCaption className="sr-only">Account transactions</TableCaption>
            <TableHeader className="bg-muted/45">
              <TableRow className="border-border/80 hover:bg-transparent">
                <TableHead scope="col" className="w-[46px] pl-4">
                  <Checkbox
                    aria-label="Select all transactions on this page"
                    onCheckedChange={toggleSelectAll}
                    checked={allOnPageSelected}
                  />
                </TableHead>
                {[
                  { field: "date", label: "Date", sortable: true },
                  { field: "description", label: "Description", sortable: false },
                  { field: "category", label: "Category", sortable: true },
                  { field: "amount", label: "Amount", sortable: true, alignRight: true },
                ].map(({ field, label, sortable, alignRight }) => (
                  <TableHead
                    key={field}
                    scope="col"
                    aria-sort={
                      sortable
                        ? sortConfig.field === field
                          ? sortConfig.direction === "asc"
                            ? "ascending"
                            : "descending"
                          : "none"
                        : undefined
                    }
                    className={cn(
                      "text-xs font-medium text-muted-foreground",
                      alignRight && "text-right"
                    )}
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() =>
                          setSortConfig({
                            field,
                            direction:
                              sortConfig.field === field &&
                              sortConfig.direction === "asc"
                                ? "desc"
                                : "asc",
                          })
                        }
                        className={cn(
                          "inline-flex items-center gap-1 hover:text-foreground transition-colors rounded-sm",
                          alignRight && "justify-end w-full"
                        )}
                      >
                        {label}
                        {sortConfig.field === field &&
                          (sortConfig.direction === "asc" ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          ))}
                      </button>
                    ) : (
                      label
                    )}
                  </TableHead>
                ))}
                <TableHead scope="col" className="text-xs font-medium text-muted-foreground">
                  Schedule
                </TableHead>
                <TableHead scope="col" className="w-[50px] pr-4">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedTransactions.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="h-36 text-center text-sm text-muted-foreground"
                  >
                    {hasFilters
                      ? "No transactions match your current filters."
                      : "No transactions recorded yet."}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedTransactions.map((t) => {
                  const txLabel = t.description || t.category || "transaction";
                  const isExpense = t.type === "EXPENSE";
                  return (
                    <TableRow
                      key={t.id}
                      className="group border-border/60 hover:bg-muted/40 transition-colors"
                    >
                      <TableCell className="pl-4">
                        <Checkbox
                          aria-label={`Select ${txLabel} on ${format(new Date(t.date), "MMM d, yyyy")}`}
                          checked={selectedIds.includes(t.id)}
                          onCheckedChange={() => toggleSelectOne(t.id)}
                        />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground whitespace-nowrap tabular-nums">
                        {format(new Date(t.date), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="text-sm font-medium text-foreground">
                        {t.description || "Untitled"}
                      </TableCell>
                      <TableCell>
                        <div className="inline-flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: categoryColors[t.category] }}
                          />
                          <span className="text-xs font-medium capitalize text-muted-foreground">
                            {t.category}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right text-sm font-semibold tabular-nums whitespace-nowrap",
                          isExpense ? "text-foreground" : "text-income"
                        )}
                      >
                        <span className="sr-only">
                          {isExpense ? "Expense: " : "Income: "}
                        </span>
                        {isExpense ? "-" : "+"}
                        {formatCurrency(t.amount, currency)}
                      </TableCell>
                      <TableCell>
                        {t.isRecurring ? (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Badge
                                  variant="secondary"
                                  className="bg-accent text-accent-foreground gap-1 font-medium"
                                >
                                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                                  {RECURRING_INTERVALS[t.recurringInterval]}
                                </Badge>
                              </TooltipTrigger>
                              <TooltipContent>
                                {t.nextRecurringDate
                                  ? `Next entry: ${format(new Date(t.nextRecurringDate), "PPP")}`
                                  : "Recurring transaction"}
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            One-time
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="pr-4">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Actions for ${txLabel}`}
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            >
                              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-36 rounded-xl">
                            <DropdownMenuItem
                              onClick={() =>
                                router.push(`/transaction/create?edit=${t.id}`)
                              }
                            >
                              Edit entry
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => deleteFn([t.id])}
                            >
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Transactions pagination"
          className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1"
        >
          <p className="text-xs text-muted-foreground tabular-nums">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
            {Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedTransactions.length)} of{" "}
            {filteredAndSortedTransactions.length}
          </p>
          <div className="flex items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-end">
            <Button
              variant="outline"
              size="sm"
              aria-label="Previous page"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="rounded-lg h-9 sm:h-8"
            >
              <ChevronLeft className="h-4 w-4 mr-1" aria-hidden="true" />
              Prev
            </Button>
            <span className="sm:hidden text-xs font-medium text-muted-foreground tabular-nums">
              Page {currentPage} of {totalPages}
            </span>
            <div className="hidden sm:flex items-center gap-1">
              {[...Array(totalPages)].map((_, i) => (
                <Button
                  key={i}
                  variant={currentPage === i + 1 ? "default" : "ghost"}
                  size="sm"
                  aria-label={`Page ${i + 1}`}
                  aria-current={currentPage === i + 1 ? "page" : undefined}
                  onClick={() => setCurrentPage(i + 1)}
                  className="w-8 h-8 rounded-lg text-xs tabular-nums"
                >
                  {i + 1}
                </Button>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              aria-label="Next page"
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="rounded-lg h-9 sm:h-8"
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" aria-hidden="true" />
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}
