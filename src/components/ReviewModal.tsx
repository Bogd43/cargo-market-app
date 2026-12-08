"use client";

import React, { useState } from "react";
import { sound } from "@/utils/sound";
import { X, Star, Check, AlertCircle } from "lucide-react";

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitReview: (data: {
    shipmentId: number;
    rating: number;
    comment: string;
    toName: string;
    toRole: "customer" | "driver";
    fromRole: "customer" | "driver";
  }) => Promise<void>;
  shipmentId: number;
  partnerName: string;
  toRole: "customer" | "driver";
  fromRole: "customer" | "driver";
}

export function ReviewModal({
  isOpen,
  onClose,
  onSubmitReview,
  shipmentId,
  partnerName,
  toRole,
  fromRole,
}: ReviewModalProps) {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>("Всё прошло отлично, пунктуально и без задержек!");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await onSubmitReview({
        shipmentId,
        rating,
        comment,
        toName: partnerName,
        toRole,
        fromRole,
      });
      sound.playSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Ошибка отправки отзыва";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-md rounded-3xl p-6 shadow-2xl border transition-all"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-color)",
          color: "var(--text-primary)",
        }}
      >
        <div className="flex items-center justify-between pb-3 border-b mb-4" style={{ borderColor: "var(--border-color)" }}>
          <div>
            <h3 className="font-bold text-base">Оставить отзыв</h3>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              {toRole === "driver" ? "Оценка работы водителя" : "Оценка заказчика перевозки"}
            </p>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1.5 rounded-xl transition hover:opacity-80"
            style={{ backgroundColor: "var(--bg-card)" }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-center py-2">
          <div className="text-sm font-semibold mb-1">
            Кому: <span className="font-bold text-base" style={{ color: "var(--accent)" }}>{partnerName}</span>
          </div>
          <div className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>
            Рейс #{shipmentId}
          </div>

          {/* Stars */}
          <div className="flex items-center justify-center gap-2 mb-3">
            {[1, 2, 3, 4, 5].map((star) => {
              const filled = (hoverRating || rating) >= star;
              return (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => {
                    sound.playClick();
                    setRating(star);
                  }}
                  className="p-1 transition-transform hover:scale-125 focus:outline-none"
                >
                  <Star
                    className={`w-8 h-8 ${
                      filled
                        ? "text-yellow-400 fill-yellow-400 drop-shadow"
                        : "text-zinc-600"
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <div className="text-xs font-bold" style={{ color: "var(--accent)" }}>
            {rating === 5 && "⭐ Превосходно! Рекомендую"}
            {rating === 4 && "👍 Хорошо, без серьёзных нареканий"}
            {rating === 3 && "😐 Нормально, были нюансы"}
            {rating === 2 && "👎 Не понравилось"}
            {rating === 1 && "❌ Очень плохо, не рекомендую"}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-3">
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              Текст отзыва
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Расскажите о пунктуальности, аккуратности и вежливости..."
              className="w-full px-3.5 py-2 rounded-xl border text-xs outline-none transition resize-none"
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-color)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="flex-1 py-2.5 rounded-xl border text-xs font-bold transition hover:opacity-80"
              style={{ borderColor: "var(--border-color)" }}
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white shadow-lg flex items-center justify-center gap-2 transition hover:opacity-90 active:scale-95 disabled:opacity-50"
              style={{ backgroundColor: "var(--accent)" }}
            >
              {loading ? (
                "Сохранение..."
              ) : (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  Опубликовать отзыв
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
