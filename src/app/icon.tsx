// Favicon ديناميكي — رمز المشتقة الجزئية ∂ كأيقونة متجهية دون أي اتصال خارجي بالخطوط
import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)",
        borderRadius: 7,
      }}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M14.2 3.5C17.4 3.5 19.5 6.1 19.5 10.6C19.5 16.5 16.3 20.5 11.4 20.5C7.6 20.5 5.2 18.1 5.2 14.6C5.2 11.1 7.8 8.6 11.5 8.6C13.6 8.6 15.3 9.4 16.3 10.8C16.4 7.1 15.1 5.4 13.1 5.4C11.7 5.4 10.6 6.1 9.9 7.2L8.1 6.1C9.2 4.4 11.3 3.5 14.2 3.5ZM11.7 10.5C9.2 10.5 7.6 12.2 7.6 14.6C7.6 16.9 9.1 18.5 11.5 18.5C14.3 18.5 16.2 16.1 16.3 12.9C15.3 11.3 13.7 10.5 11.7 10.5Z"
          fill="white"
        />
      </svg>
    </div>,
    { ...size },
  );
}
