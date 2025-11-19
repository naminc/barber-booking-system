import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Header from "../components/Header";
import BookingProgressIndicator from "../components/BookingProgressIndicator";
import {
  FaUserTie,
  FaArrowRight,
  FaArrowLeft,
  FaStar,
  FaCheckCircle,
  FaAward,
} from "react-icons/fa";
import { useBookingContext } from "../context/BookingContext";
import { useNavigate } from "react-router-dom";
import { useStaff } from "../hooks";
import LoadingState from "../components/LoadingState";
import { getImageUrl } from "../utils/formatHelpers";
import "../theme.css";

const SelectBarber = () => {
  const { bookingData, updateBookingData } = useBookingContext();
  const navigate = useNavigate();
  const { staff, loading, error, fetchStaff } = useStaff();
  const [selectedBarber, setSelectedBarber] = useState(
    bookingData.barber || ""
  );

  // Fetch staff khi component mount
  useEffect(() => {
    fetchStaff();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filter only active staff
  const activeStaff = staff.filter((member) => member.status === "active");

  const handleBarberSelect = (barber) => {
    setSelectedBarber(barber.id);
    updateBookingData({
      barber: barber.name,
      barberId: barber.id,
      barberDetails: barber,
    });
  };

  const handleNext = () => {
    if (!selectedBarber) {
      toast.warning("Vui lòng chọn thợ barber trước khi tiếp tục");
      return;
    }
    navigate("/booking/select-time");
  };

  const handleBack = () => {
    navigate("/booking/select-service");
  };

  const renderStars = (rating = 5) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <FaStar
            key={star}
            className={`text-sm ${
              star <= rating ? "text-yellow-400" : "text-gray-400"
            }`}
          />
        ))}
      </div>
    );
  };

  if (loading) return <LoadingState />;

  if (error) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-[#0d0d0d] to-[#1a1a1a] text-white">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="barber-btn px-6 py-3 rounded-lg"
            >
              Thử lại
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (activeStaff.length === 0) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-[#0d0d0d] to-[#1a1a1a] text-white">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-[var(--color-text-muted)] mb-4">
              Hiện tại chưa có thợ nào sẵn sàng phục vụ
            </p>
            <button
              onClick={() => navigate("/booking/select-service")}
              className="barber-btn px-6 py-3 rounded-lg"
            >
              Quay lại
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#0d0d0d] to-[#1a1a1a] text-white">
      <Header />

      <div className="px-4 py-16">
        <div className="max-w-6xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[var(--color-gold)] to-[#d4af37] rounded-full mb-6 shadow-lg">
              <FaUserTie className="text-2xl text-black" />
            </div>
            <h2 className="barber-title text-4xl md:text-5xl mb-4 text-[var(--color-gold)]">
              CHỌN THỢ BARBER
            </h2>
            <p className="text-[var(--color-text-light)] text-lg max-w-2xl mx-auto leading-relaxed">
              Chọn thợ barber phù hợp với dịch vụ bạn đã chọn
            </p>
          </div>

          {/* Progress Indicator */}
          <BookingProgressIndicator currentStep={2} />

          {/* Selected Service Info */}
          {bookingData.service && (
            <div className="mb-8 text-center">
              <div className="inline-flex items-center gap-2 bg-[var(--color-gold)]/20 border border-[var(--color-gold)]/30 px-4 py-2 rounded-lg">
                <span className="text-[var(--color-gold)] font-semibold">
                  Dịch vụ đã chọn:
                </span>
                <span className="text-[var(--color-text-main)]">
                  {bookingData.service}
                </span>
              </div>
            </div>
          )}

          {/* Barbers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {activeStaff.map((barber, index) => (
              <div
                key={barber.id}
                onClick={() => handleBarberSelect(barber)}
                className={`group relative overflow-hidden rounded-2xl border-2 transition-all duration-500 cursor-pointer ${
                  selectedBarber === barber.id
                    ? "border-[var(--color-gold)] bg-gradient-to-br from-[var(--color-gold)]/20 to-[var(--color-gold)]/5 shadow-[0_0_30px_rgba(194,158,117,0.4)] scale-105"
                    : "border-[var(--color-border)] bg-[var(--color-dark-bg2)] hover:border-[var(--color-gold)]/50 hover:shadow-[0_10px_40px_rgba(0,0,0,0.3)] hover:scale-105"
                }`}
                style={{
                  animation: `fadeInUp 0.6s ease-out ${index * 0.1}s both`,
                }}
              >
                {/* Shine effect on hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>

                {/* Selection badge */}
                {selectedBarber === barber.id && (
                  <div className="absolute top-4 right-4 w-12 h-12 bg-[var(--color-gold)] rounded-full flex items-center justify-center shadow-lg animate-bounce z-20">
                    <FaCheckCircle className="text-black text-2xl" />
                  </div>
                )}

                <div className="p-6 text-center relative z-10">
                  {/* Avatar with animated border */}
                  <div className="relative inline-block mb-4">
                    <div
                      className={`absolute inset-0 rounded-full transition-all duration-500 ${
                        selectedBarber === barber.id
                          ? "bg-gradient-to-r from-[var(--color-gold)] via-[#d4af37] to-[var(--color-gold)] animate-spin-slow p-[3px]"
                          : "bg-[var(--color-gold)]/20 p-[2px]"
                      }`}
                    >
                      <div className="w-full h-full bg-[var(--color-dark-bg2)] rounded-full"></div>
                    </div>
                    <div
                      className={`relative w-28 h-28 mx-auto transition-transform duration-300 ${
                        selectedBarber === barber.id
                          ? "scale-110"
                          : "group-hover:scale-110"
                      }`}
                    >
                      {barber.image ? (
                        <img
                          src={getImageUrl(barber.image)}
                          alt={barber.name}
                          className="w-full h-full object-cover rounded-full"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              barber.name
                            )}&background=random&size=128`;
                          }}
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[var(--color-gold)]/30 to-[var(--color-gold)]/10 rounded-full flex items-center justify-center text-6xl">
                          👨‍💼
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Name */}
                  <h3 className="text-xl font-bold text-[var(--color-text-main)] mb-3 group-hover:text-[var(--color-gold)] transition-colors">
                    {barber.name}
                  </h3>

                  {/* Rating with stars */}
                  <div className="flex items-center justify-center gap-2 mb-4 px-3 py-2 bg-[var(--color-dark-bg)]/50 rounded-lg inline-flex">
                    {renderStars(5)}
                    <span className="text-sm text-[var(--color-gold)] font-bold ml-1">
                      5.0
                    </span>
                  </div>

                  {/* Divider */}
                  <div className="h-px bg-gradient-to-r from-transparent via-[var(--color-border)] to-transparent mb-4"></div>

                  {/* Specialty tag */}
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--color-gold)]/10 border border-[var(--color-gold)]/30 rounded-full mb-3">
                    <div className="w-2 h-2 bg-[var(--color-gold)] rounded-full animate-pulse"></div>
                    <span className="text-sm text-[var(--color-gold)] font-semibold">
                      {barber.specialization}
                    </span>
                  </div>

                  {/* Experience badge */}
                  <div className="text-xs text-[var(--color-text-muted)] bg-[var(--color-dark-bg)] px-3 py-1 rounded-full inline-block">
                    <FaAward className="inline mr-1 text-[var(--color-gold)]" />
                    {barber.experience || "Chuyên nghiệp"} kinh nghiệm
                  </div>
                </div>

                {/* Bottom highlight line for selected */}
                {selectedBarber === barber.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[var(--color-gold)] to-transparent"></div>
                )}
              </div>
            ))}
          </div>

          <style>{`
            @keyframes fadeInUp {
              from {
                opacity: 0;
                transform: translateY(30px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            @keyframes spin-slow {
              from {
                transform: rotate(0deg);
              }
              to {
                transform: rotate(360deg);
              }
            }
            .animate-spin-slow {
              animation: spin-slow 3s linear infinite;
            }
          `}</style>

          {/* Navigation Buttons */}
          <div className="flex flex-col sm:flex-row justify-between gap-4 sm:gap-0">
            <button
              onClick={handleBack}
              className="barber-btn flex items-center justify-center gap-2 px-6 py-3 text-base font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105"
            >
              <FaArrowLeft className="text-base" />
              <span>Quay lại</span>
            </button>

            <button
              onClick={handleNext}
              className={`barber-btn flex items-center justify-center gap-2 px-6 py-3 text-base font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 ${
                !selectedBarber ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={!selectedBarber}
            >
              <span>Tiếp tục</span>
              <FaArrowRight className="text-base" />
            </button>
          </div>

          {!selectedBarber && (
            <div className="text-center mt-4">
              <p className="text-[var(--color-text-muted)] text-sm">
                Vui lòng chọn thợ barber để tiếp tục
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default SelectBarber;
