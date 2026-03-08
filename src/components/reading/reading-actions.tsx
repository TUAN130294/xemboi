"use client";

import { useCallback, RefObject, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useReadingStore } from "@/stores/reading-store";
import { toJpeg } from "html-to-image";
import { DownloadIcon } from "lucide-react";

interface ReadingActionsProps {
  resultRef?: RefObject<HTMLDivElement | null>;
}

/** Action bar shown on the completed reading result screen */
export function ReadingActions({ resultRef }: ReadingActionsProps) {
  const router = useRouter();
  const { readingId, reset, send, spreadType } = useReadingStore();
  const [isCapturing, setIsCapturing] = useState(false);

  const handleSave = useCallback(() => {
    alert("Đã lưu bài đọc của bạn!");
  }, []);

  const handleShare = useCallback(async () => {
    if (!resultRef || !resultRef.current) return;
    try {
      setIsCapturing(true);

      // Select the element to capture
      const element = resultRef.current;

      // Un-hide the watermark for the capture
      const watermark = element.querySelector('.watermark') as HTMLElement | null;
      if (watermark) watermark.style.display = 'block';

      // Hide elements we don't want in the screenshot
      const nonCaptureElements = document.querySelectorAll('.no-capture');
      nonCaptureElements.forEach(el => {
        (el as HTMLElement).style.display = 'none';
      });

      // Await a small timeout to ensure DOM updates take effect before capture
      await new Promise(resolve => setTimeout(resolve, 100));

      const dataUrl = await toJpeg(element, {
        quality: 0.9,
        backgroundColor: '#05051a',
        pixelRatio: 2,
      });

      // Restore elements
      if (watermark) watermark.style.display = 'none';
      nonCaptureElements.forEach(el => {
        (el as HTMLElement).style.display = '';
      });

      // Create download link
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `tarot-vn-${spreadType}-${new Date().toISOString().split('T')[0]}.jpg`;
      link.click();
    } catch (error) {
      console.error("Failed to capture image:", error);
      alert("Đã xảy ra lỗi khi tạo ảnh chia sẻ. Vui lòng thử lại.");
    } finally {
      setIsCapturing(false);
    }
  }, [resultRef, spreadType]);

  const handleReadAgain = useCallback(() => {
    reset();
    send("START");
  }, [reset, send]);

  const handleHome = useCallback(() => {
    router.push("/");
  }, [router]);

  return (
    <div className="flex flex-wrap gap-3 justify-center w-full max-w-lg mx-auto px-4">
      <Button variant="primary" size="md" onClick={handleSave}>
        Lưu
      </Button>
      <Button
        variant="secondary"
        size="md"
        onClick={handleShare}
        disabled={isCapturing}
        className="flex items-center gap-2"
      >
        <DownloadIcon className="w-4 h-4" />
        {isCapturing ? "Đang tạo ảnh..." : "Tải ảnh Chiếu Thư"}
      </Button>
      <Button variant="ghost" size="md" onClick={handleReadAgain}>
        Đọc lại
      </Button>
      <Button variant="ghost" size="md" onClick={handleHome}>
        Về trang chủ
      </Button>
    </div>
  );
}
