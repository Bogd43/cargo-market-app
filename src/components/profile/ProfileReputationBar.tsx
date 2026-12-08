"use client";

import React, { useState } from "react";
import { Review } from "@/db/schema";
import { sound } from "@/utils/sound";
import { Star, MessageSquareText, ShieldCheck, X, CheckCircle2, Award, Sparkles } from "lucide-react";

type ModalKind = "rating" | "reviews" | "verified" | null;

interface ProfileReputationBarProps {
  rating: number;
  reviews: Review[];
  ratingTitle: string;
  ratingSubtitle: string;
  reviewsTitle: string;
  reviewsEmptyText: string;
  verifiedTitle: string;
  verifiedPoints: string[];
  verifiedNote: string;
}

export function ProfileReputationBar({
  rating,
  reviews,
  ratingTitle,
  ratingSubtitle,
  reviewsTitle,
  reviewsEmptyText,
  verifiedTitle,
  verifiedPoints,
  verifiedNote,
}: ProfileReputationBarProps) {
  const [modal, setModal] = useState<ModalKind>(null);

  const average =
    reviews.length > 0
      ? reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0) / reviews.length
      : Number(rating || 5);
  const rounded = Math.round(average * 10) / 10;

  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => Number(r.rating) === star).length,
  }));
  const maxCount = Math.max(1, ...distribution.map((d) => d.count));

  const open = (kind: Exclude<ModalKind, null>) => {
    sound.playClick();
    setModal(kind);
  };

  const chips = [
    {
      kind: "rating" as const,
      icon: <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />,
      value: rounded.toFixed(1),
      label: "Рейтинг",
    },
    {
      kind: "reviews" as const,
      icon: <MessageSquareText className="w-4 h-4 text-sky-400" />,
      value: String(reviews.length),
      label: reviews.length === 1 ? "Отзыв" : "Отзывов",
    },
    {
      kind: "verified" as const,
      icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
      value: "Проверен",
      label: verifiedTitle,
    },
  ];

  return (
    <>
      {/* Compact horizontal reputation chips */}
      <div className="grid grid-cols-3 gap-2">
        {chips.map((chip) => (
          <button
            key={chip.kind}
            onClick={() => open(chip.kind)}
            className="p-2.5 rounded-2xl border flex flex-col items-center gap-1 transition-all active:scale-95 hover:border-[var(--accent)] group"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-color)",
            }}
            title="Нажмите, чтобы посмотреть подробности"
          >
            <span
              className="p-1.5 rounded-xl group-hover:scale-110 transition-transform"
              style={{ backgroundColor: "var(--bg-card)" }}
            >
              {chip.icon}
            </span>
            <span className="text-sm font-black leading-none" style={{ color: "var(--text-primary)" }}>
              {chip.value}
            </span>
            <span
              className="text-[9px] font-semibold leading-none truncate w-full text-center"
              style={{ color: "var(--text-secondary)" }}
            >
              {chip.label}
            </span>
          </button>
        ))}
      </div>

      {/* Popup with details */}
      {modal && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setModal(null)}
        >
          <div
            className="w-full sm:max-w-md max-h-[80vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border shadow-2xl animate-in slide-in-from-bottom duration-250 p-5"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-color)",
              color: "var(--text-primary)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sheet handle */}
            <div className="w-10 h-1.5 rounded-full mx-auto mb-3 opacity-40 sm:hidden" style={{ backgroundColor: "var(--text-secondary)" }} />

            <div className="flex items-start justify-between gap-3 pb-3 mb-4 border-b" style={{ borderColor: "var(--border-color)" }}>
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="p-2 rounded-xl shrink-0"
                  style={{ backgroundColor: "var(--bg-card)", color: "var(--accent)" }}
                >
                  {modal === "rating" && <Award className="w-5 h-5" />}
                  {modal === "reviews" && <MessageSquareText className="w-5 h-5" />}
                  {modal === "verified" && <ShieldCheck className="w-5 h-5" />}
                </span>
                <div className="min-w-0">
                  <h3 className="font-black text-base leading-tight">
                    {modal === "rating" && ratingTitle}
                    {modal === "reviews" && reviewsTitle}
                    {modal === "verified" && verifiedTitle}
                  </h3>
                  <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {modal === "rating" && ratingSubtitle}
                    {modal === "reviews" && `${reviews.length} записей`}
                    {modal === "verified" && "Статус подтверждения Cargo ID"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  sound.playClick();
                  setModal(null);
                }}
                className="p-1.5 rounded-xl transition hover:opacity-80 shrink-0"
                style={{ backgroundColor: "var(--bg-card)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* RATING CONTENT */}
            {modal === "rating" && (
              <div className="space-y-4">
                <div
                  className="p-4 rounded-2xl border text-center"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                >
                  <div className="text-4xl font-black text-yellow-400 flex items-center justify-center gap-1">
                    {rounded.toFixed(1)}
                    <Star className="w-7 h-7 fill-yellow-400 text-yellow-400" />
                  </div>
                  <div className="text-[11px] mt-1" style={{ color: "var(--text-secondary)" }}>
                    Средняя оценка на основе {reviews.length || 0}{" "}
                    {reviews.length === 1 ? "отзыва" : "отзывов"}
                  </div>
                  <div className="flex justify-center gap-0.5 mt-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          rounded >= s ? "text-yellow-400 fill-yellow-400" : "text-zinc-600"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  {distribution.map((d) => (
                    <div key={d.star} className="flex items-center gap-2 text-[11px]">
                      <span className="w-3 font-bold text-zinc-400">{d.star}</span>
                      <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                      <div
                        className="flex-1 h-2 rounded-full overflow-hidden"
                        style={{ backgroundColor: "var(--bg-card)" }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${(d.count / maxCount) * 100}%`,
                            backgroundColor: "var(--accent)",
                          }}
                        />
                      </div>
                      <span className="w-5 text-right font-semibold text-zinc-400">{d.count}</span>
                    </div>
                  ))}
                </div>

                <div
                  className="p-3 rounded-xl text-[11px] flex items-start gap-2"
                  style={{ backgroundColor: "var(--bg-card)", color: "var(--text-secondary)" }}
                >
                  <Sparkles className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--accent)" }} />
                  <span>
                    Рейтинг влияет на приоритет ваших заявок и ставок в выдаче биржи Cargo Market.
                    Оценки взаимные: партнёры оценивают друг друга после завершения рейса.
                  </span>
                </div>
              </div>
            )}

            {/* REVIEWS CONTENT */}
            {modal === "reviews" && (
              <div className="space-y-2.5">
                {reviews.length === 0 ? (
                  <div className="p-6 text-center">
                    <div
                      className="w-11 h-11 rounded-2xl mx-auto flex items-center justify-center mb-3"
                      style={{ backgroundColor: "var(--bg-card)" }}
                    >
                      <MessageSquareText className="w-5 h-5 opacity-40" />
                    </div>
                    <p className="text-xs font-semibold">Отзывов пока нет</p>
                    <p className="text-[11px] mt-1" style={{ color: "var(--text-secondary)" }}>
                      {reviewsEmptyText}
                    </p>
                  </div>
                ) : (
                  reviews.map((r) => (
                    <div
                      key={r.id}
                      className="p-3 rounded-2xl border text-xs"
                      style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-bold truncate">{r.fromName}</span>
                        <span className="flex items-center gap-1 font-black text-yellow-400 shrink-0">
                          <Star className="w-3.5 h-3.5 fill-yellow-400" />
                          {r.rating}
                        </span>
                      </div>
                      <div className="text-[10px] mb-1.5" style={{ color: "var(--text-muted)" }}>
                        {r.fromRole === "customer" ? "Заказчик" : "Перевозчик"}
                        {r.shipmentId ? ` · Рейс #${r.shipmentId}` : ""}
                      </div>
                      {r.comment && (
                        <p className="italic leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                          «{r.comment}»
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* VERIFIED CONTENT */}
            {modal === "verified" && (
              <div className="space-y-3">
                <div
                  className="p-4 rounded-2xl border bg-emerald-500/10 border-emerald-500/30 flex items-center gap-3"
                >
                  <ShieldCheck className="w-9 h-9 text-emerald-400 shrink-0" />
                  <div>
                    <div className="font-black text-sm text-emerald-400">{verifiedTitle}</div>
                    <div className="text-[11px] text-zinc-300">{verifiedNote}</div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {verifiedPoints.map((point, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl border flex items-center gap-2 text-[11px]"
                      style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span style={{ color: "var(--text-secondary)" }}>{point}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
