import LogoBlack from "@/assets/logoBlack.svg";
import LogoWhite from "@/assets/logoWhite.svg";
import MoitLogo from "@/assets/moit-logo.png";
import { FaFacebook, FaTiktok, FaYoutube } from "react-icons/fa";

export const Footer = () => {
  return (
    <footer className="bg-[var(--color-background)] py-8 sm:py-12 border-t border-[var(--color-border)] text-[var(--color-textSecondary)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <div className="flex justify-start mb-8 sm:mb-12">
          <img
            src={LogoBlack}
            alt="CINECHAO Logo"
            className="dark:hidden h-8 sm:h-10 object-contain"
          />
          <img
            src={LogoWhite}
            alt="CINECHAO Logo"
            className="hidden dark:block h-8 sm:h-10 object-contain"
          />
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* About Me */}
          <div className="space-y-4">
            <h3 className="text-[var(--color-primary)] font-semibold text-lg sm:text-xl uppercase">
              About Me
            </h3>
            <p className="text-sm sm:text-base leading-relaxed">
              This is a brief introduction about me or my company.
            </p>
            {/* Logo Bộ Công Thương */}
            <div className="mt-6">
              <a
                href="http://online.gov.vn/Home"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block"
              >
                <img
                  src={MoitLogo}
                  alt="Đã thông báo Bộ Công Thương"
                  className="h-8 sm:h-10 hover:opacity-80 transition-opacity"
                />
              </a>
            </div>
          </div>

          {/* Terms & Conditions */}
          <div className="space-y-4">
            <h3 className="text-[var(--color-primary)] font-semibold text-lg sm:text-xl uppercase">
              Terms & Conditions
            </h3>
            <ul className="space-y-2 sm:space-y-3">
              <li>
                <a
                  href="#"
                  className="text-sm sm:text-base hover:text-[var(--color-accent)] transition-colors block py-1"
                >
                  Membership Requirements
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-sm sm:text-base hover:text-[var(--color-accent)] transition-colors block py-1"
                >
                  Terms of Use
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-sm sm:text-base hover:text-[var(--color-accent)] transition-colors block py-1"
                >
                  Online Ticket Booking Guide
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-sm sm:text-base hover:text-[var(--color-accent)] transition-colors block py-1"
                >
                  General Rules and Policies
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-sm sm:text-base hover:text-[var(--color-accent)] transition-colors block py-1"
                >
                  Consumer Personal Data Protection Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="space-y-4 md:col-span-2 lg:col-span-1">
            <h3 className="text-[var(--color-primary)] font-semibold text-lg sm:text-xl uppercase">
              Customer Service
            </h3>
            <div className="space-y-2 sm:space-y-3">
              <p className="text-sm sm:text-base">
                Hotline:{" "}
                <a
                  href="tel:19000100C6"
                  className="hover:text-[var(--color-accent)] transition-colors font-medium"
                >
                  19000100C6
                </a>
              </p>
              <p className="text-sm sm:text-base">
                Working hours: 9:00 - 17:00
              </p>
              <p className="text-sm sm:text-base">
                Support email:{" "}
                <a
                  href="mailto:cskh@cinechao.vn"
                  className="hover:text-[var(--color-accent)] transition-colors font-medium"
                >
                  cskh@cinechao.vn
                </a>
              </p>
            </div>

            <div className="mt-6 space-y-3">
              <h4 className="font-semibold text-base sm:text-lg">
                Social Media
              </h4>
              <div className="flex gap-4 sm:gap-6">
                <a
                  href="#"
                  aria-label="Facebook"
                  className="hover:text-[var(--color-accent)] transition-colors p-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg"
                >
                  <FaFacebook size={24} />
                </a>
                <a
                  href="#"
                  aria-label="YouTube"
                  className="hover:text-[var(--color-accent)] transition-colors p-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg"
                >
                  <FaYoutube size={24} />
                </a>
                <a
                  href="#"
                  aria-label="TikTok"
                  className="hover:text-[var(--color-accent)] transition-colors p-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg"
                >
                  <FaTiktok size={24} />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Company Info */}
        <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-[var(--color-border)]">
          <div className="text-center space-y-2 sm:space-y-3">
            <p className="text-xs sm:text-sm font-medium">
              © 2025 CINECHAO. All rights reserved.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed max-w-2xl mx-auto">
              CINECHAO Vietnam Co., Ltd <br />
              Address: Tower T, F-Town Building No.1, FPT Software, Saigon
              HiTech Park, Tan Phu Ward, Thu Duc City, Ho Chi Minh City
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
