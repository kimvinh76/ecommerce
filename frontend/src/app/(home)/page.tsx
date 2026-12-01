"use client";
import BannerSlider from "./components/Banner";
import CategorySidebar from "./components/CategorySidebar";
import BrandCarousel from "./components/BrandCarousel";
import BookShowCase from "@/app/(home)/components/BookShowCase";
import BookNewest from "@/app/(home)/components/BookNewest";
import EventShowcase from "@/app/(home)/components/EventShowcase";
import { useTop10BestSellingBooks, useTop10NewestBooks } from "@/hooks/useBook";
import { useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { bestSelling, isLoading: Selling } = useTop10BestSellingBooks();
  const { newest, isLoading: Newest } = useTop10NewestBooks();

  useEffect(() => {
    if (searchParams.get("deletedBook") === "1") {
      toast.error("Sách đã bị xóa khỏi hệ thống");
      router.replace("/");
    }
  }, [router, searchParams]);

  if (Selling || Newest)
    return (
      <div className="text-center py-4 text-sm text-gray-500">
        Đang tải thông tin sách...
      </div>
    );

  return (
    <div className="w-full max-w-[1200px] p-2 mt-4 mx-auto">
      {/* KHU VỰC TRÊN: Sidebar và Banner nằm ngang */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-1 mb-8">
        <CategorySidebar />
        <BannerSlider />
      </div>

      {/* KHU VỰC DƯỚI: Các section sách nằm dọc (Full width) */}
      <div className="flex flex-col gap-8">
        <EventShowcase />
        <BookShowCase title={"Sách bán chạy"} books={bestSelling || []} />
        <BookNewest title={"Sách mới nhất"} books={newest || []} />

        <div className="flex justify-center -mt-4 mb-6">
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-emerald-600 text-emerald-700 font-semibold text-sm hover:bg-emerald-600 hover:text-white transition-colors"
          >
            Xem toàn bộ sách →
          </Link>
        </div>
      </div>

      <BrandCarousel />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="text-center py-10">Đang tải trang chủ...</div>}>
      <HomeContent />
    </Suspense>
  );
}