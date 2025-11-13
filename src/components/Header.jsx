import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  FaCalendarCheck,
  FaBoxOpen,
  FaMoneyBillWave,
  FaCarSide,
  FaBars,
  FaTimes,
  FaTv,
  FaEye,
  FaBell,
  FaCar, 
  FaPlusCircle, 
  FaEdit,
  FaSuperpowers,
  FaTasks,
  FaUserTie,
} from "react-icons/fa";
import logo from "../assests/companylogo.webp";


const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false); // for mobile full menu
  const [tvMenuOpen, setTvMenuOpen] = useState(false); // for desktop TV/View dropdown
  const menuRef = useRef(null);
  const tvMenuRef = useRef(null);

  // Close menus if clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        (menuRef.current && !menuRef.current.contains(event.target)) &&
        (tvMenuRef.current && !tvMenuRef.current.contains(event.target))
      ) {
        setMenuOpen(false);
        setTvMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="w-full z-50 fixed top-0 left-0">
      <nav className="bg-white text-black px-4 py-3 flex justify-between items-center md:px-6">
        {/* Logo */}
        <Link to="/" aria-label="Home" className="flex items-center gap-3">
          <img
            src={logo}
            alt="Logo"
            width={107}
            height={20}
            className="w-[107px] h-auto"
            loading="lazy"
          />
        </Link>
 
        <div className="hidden md:flex gap-2 md:gap-3 text-[10px] md:text-xs items-center">
          {/*  <Link
              to="/today-drops"
              className="flex items-center gap-1 md:gap-2 bg-sky-700 hover:bg-sky-800 text-white px-2 py-1 rounded-xl transition-colors"
            >
              <FaCalendarCheck className="text-white text-[12px] md:text-base" />
              <span>Today Drops</span>
            </Link>
            <Link
              to="/pendingdrops"
              className="flex items-center gap-1 md:gap-2 bg-red-700 hover:bg-red-800 text-white px-2 py-1 rounded-xl transition-colors"
            >
              <FaBoxOpen className="text-white text-[12px] md:text-base" />
              <span>Pending Drops</span>
            </Link>
            <Link
              to="/paypending"
              className="flex items-center gap-1 md:gap-2 bg-orange-700 hover:bg-orange-800 text-white px-2 py-1 rounded-xl animate-bounce transition-colors"
            >
              <FaMoneyBillWave className="text-white text-[12px] md:text-base" />
              <span>Pending Payments</span>
            </Link>
            <Link
              to="/zoomcarbookings"
              className="flex items-center gap-1 md:gap-2 bg-green-700 hover:bg-green-800 text-white px-2 py-1 rounded-xl transition-colors"
            >
              <FaCarSide className="text-white text-[12px] md:text-base" />
              <span>Zoomcar Bookings</span>
            </Link>
            <Link
              to="/zoomcarvehicles"
              className="flex items-center gap-1 md:gap-2 bg-green-900 hover:bg-green-700 text-white px-2 py-1 rounded-xl transition-colors"
            >
              <FaCarSide className="text-white text-[12px] md:text-base" />
              <span>Zoomcar Vehicles</span>
            </Link> */}

            {/* TV / View dropdown menu (Desktop only) */}
            <div className="relative" ref={tvMenuRef}>
              <button
                onClick={() => setTvMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 px-3 py-2"
              >
                <FaBars className="text-black text-lg" />
              </button>

              {tvMenuOpen && (
                <div className="absolute right-0 mt-2 w-[200px] bg-white text-black rounded-lg shadow-lg flex flex-col overflow-hidden z-50">
                  <Link
                  to="/today-drops"
                  className="flex items-center gap-1 md:gap-2 hover:bg-gray-100 px-2 py-1 transition-colors"
                >
                  <FaCalendarCheck className="text-blue-700 text-[12px] md:text-base" />
                  <span>Today Drops</span>
                </Link>
                <Link
                  to="/pendingdrops"
                  className="flex items-center gap-1 md:gap-2 hover:bg-gray-100  px-2 py-1 transition-colors"
                >
                  <FaBoxOpen className="text-red-700 text-[12px] md:text-base" />
                  <span>Pending Drops</span>
                </Link>
                <Link
                  to="/paypending"
                  className="flex items-center gap-1 md:gap-2 hover:bg-gray-100 px-2 py-1 transition-colors"
                >
                  <FaMoneyBillWave className="text-amber-700 text-[12px] md:text-base" />
                  <span>Pending Payments</span>
                </Link>
                <Link
                  to="/zoomcarbookings"
                  className="flex items-center gap-1 md:gap-2 hover:bg-gray-100  px-2 py-1 transition-colors"
                >
                  <FaCarSide className="text-green-700 text-[12px] md:text-base" />
                  <span>Zoomcar Bookings</span>
                </Link>
                <Link
                  to="/zoomcarvehicles"
                  className="flex items-center gap-1 md:gap-2 hover:bg-gray-100 px-2 py-1 transition-colors"
                >
                  <FaCarSide className="text-lime-600 text-[12px] md:text-base" />
                  <span>Zoomcar Vehicles</span>
                </Link>
                <hr className="my-1" />
                <Link
                  to="/tv"
                  onClick={() => setTvMenuOpen(false)}
                  className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                >
                  <FaTv className="text-sky-700" /> TV
                </Link>
                <Link
                  to="/view-messages"
                  onClick={() => setTvMenuOpen(false)}
                  className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                >
                  <FaEye className="text-green-700" /> View Messages
                </Link>
                <Link
                    to="/fcm-dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                  >
                <FaBell className="text-indigo-600" /> FCM Dashboard
                </Link>
                <Link
                    to="/vehicles"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <FaCar className="text-sky-600" /> Vehicles
                  </Link>

                  <Link
                    to="/add"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <FaPlusCircle className="text-pink-600" /> Add Vehicle
                  </Link>

                  <Link
                    to="/edit"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <FaEdit className="text-red-600" /> Edit Vehicle
                  </Link>
                  <Link
                    to="/callreports"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <FaSuperpowers className="text-red-600" /> Call Reports
                  </Link>
                  <Link
                    to="/managertasks"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <FaTasks className="text-indigo-600" /> Manager Tasks
                  </Link>
                  <Link
                    to="/agenttasks"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <FaUserTie className="text-green-600" /> Agent Tasks
                  </Link>

              </div>
            )}
          </div>
        </div>

        {/* ===== Mobile Menu Button ===== */}
        <div className="md:hidden relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 px-3 py-2"
            aria-label="Toggle Menu"
          >
            {menuOpen ? (
              <FaTimes className="text-black text-lg" />
            ) : (
              <FaBars className="text-black text-lg" />
            )}
          </button>

          {/* ===== Mobile Dropdown (All Links + Icons) ===== */}
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white text-black rounded-lg shadow-lg flex flex-col overflow-hidden z-50">
              <Link
                to="/today-drops"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
              >
                <FaCalendarCheck className="text-sky-600" /> Today Drops
              </Link>
              <Link
                to="/pendingdrops"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
              >
                <FaBoxOpen className="text-red-600" /> Pending Drops
              </Link>
              <Link
                to="/paypending"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
              >
                <FaMoneyBillWave className="text-orange-600" /> Pending Payments
              </Link>
              <Link
                to="/zoomcarbookings"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
              >
                <FaCarSide className="text-green-600" /> Zoomcar Bookings
              </Link>
              <Link
                to="/zoomcarvehicles"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
              >
                <FaCarSide className="text-green-800" /> Zoomcar Vehicles
              </Link>
              <hr className="my-1" />
              <Link
                to="/tv"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
              >
                <FaTv className="text-sky-700" /> TV
              </Link>
              <Link
                to="/view-messages"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
              >
                <FaEye className="text-green-700" /> View Messages
              </Link>
              <Link
                    to="/fcm-dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                  >
                <FaBell className="text-indigo-600" /> FCM Dashboard
                </Link>
                <Link
                  to="/vehicles"
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                >
                  <FaCar className="text-sky-600" /> Vehicles
                </Link>

                <Link
                  to="/add"
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                >
                  <FaPlusCircle className="text-pink-600" /> Add Vehicle
                </Link>

                <Link
                  to="/edit"
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                >
                  <FaEdit className="text-red-600" /> Edit Vehicle
                </Link>
                <Link
                  to="/callreports"
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                >
                  <FaSuperpowers className="text-red-600" /> Call Reports
                </Link>
                <Link
                    to="/managertasks"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <FaTasks className="text-indigo-600" /> Manager Tasks
                  </Link>
                  <Link
                    to="/agenttasks"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <FaUserTie className="text-green-600" /> Agent Tasks
                  </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
