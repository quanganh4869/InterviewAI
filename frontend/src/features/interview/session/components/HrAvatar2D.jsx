import React from "react";

export default function HrAvatar2D({ isSpeaking }) {
  return (
    <div
      className="interview-studio-neutral relative flex h-full w-full items-center justify-center overflow-hidden p-4"
      style={{
        background:
          "radial-gradient(circle at 50% 35%, rgba(228, 217, 200, 0.35), transparent 65%), linear-gradient(180deg, #F9F7F3 0%, #F0EBE3 100%)",
      }}
    >
      <div
        className={`relative flex items-center justify-center transition-transform duration-300 ${
          isSpeaking ? "scale-[1.025]" : "scale-100"
        }`}
      >
        {isSpeaking ? (
          <>
            <span className="pointer-events-none absolute -inset-4 animate-ping rounded-full border-2 border-[#747CC5]/30" />
            <span className="pointer-events-none absolute -inset-2 rounded-full border-2 border-[#747CC5]/45 shadow-[0_0_24px_rgba(116,124,197,0.22)]" />
          </>
        ) : null}

        <div className="relative h-56 w-56 sm:h-64 sm:w-64 overflow-hidden rounded-full border-4 border-white shadow-md">
          <img
            src="/illustrations/ai-interviewer-3d.jpg"
            alt="Người phỏng vấn AI"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}
