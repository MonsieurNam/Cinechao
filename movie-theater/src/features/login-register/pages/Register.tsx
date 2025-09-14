import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Header } from "../../../layouts/components/guest/Header";
import { Footer } from "../../../layouts/components/guest/Footer";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    confirmEmail: "",
    phone: "",
    password: "",
    confirmPassword: "",
    agree: false,
    isMember: false,
    dob: "",
  });

  const [errors, setErrors] = useState({
    firstName: false,
    lastName: false,
    firstNameInvalid: false,
    lastNameInvalid: false,
    emailMismatch: false,
    password: false,
    confirmPassword: false,
    agree: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [countdown, setCountdown] = useState(3);

  // Regex chỉ cho phép chữ và khoảng trắng
  const nameRegex = /^[A-Za-z\s]*$/;

  useEffect(() => {
    if (showModal) {
      let counter = 3;
      const interval = setInterval(() => {
        counter -= 1;
        setCountdown(counter);
        if (counter === 0) {
          clearInterval(interval);
          navigate("/login");
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [showModal, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Khi nhập vào firstName hoặc lastName thì kiểm tra ngay lập tức
    if (name === "firstName") {
      setErrors((prev) => ({
        ...prev,
        firstNameInvalid: !nameRegex.test(value),
        firstName: value.trim() === "",
      }));
    }
    if (name === "lastName") {
      setErrors((prev) => ({
        ...prev,
        lastNameInvalid: !nameRegex.test(value),
        lastName: value.trim() === "",
      }));
    }
    if (name === "email" || name === "confirmEmail") {
      setErrors((prev) => ({
        ...prev,
        emailMismatch:
          name === "email"
            ? value !== formData.confirmEmail
            : formData.email !== value,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors = {
      firstName: formData.firstName.trim() === "",
      lastName: formData.lastName.trim() === "",
      firstNameInvalid: !nameRegex.test(formData.firstName),
      lastNameInvalid: !nameRegex.test(formData.lastName),
      emailMismatch: formData.email !== formData.confirmEmail,
      password: formData.password === "",
      confirmPassword:
        formData.confirmPassword === "" ||
        formData.password !== formData.confirmPassword,
      agree: !formData.agree,
    };

    setErrors(newErrors);

    const hasError = Object.values(newErrors).some((error) => error);
    if (!hasError) {
      // Lưu dữ liệu vào localStorage dưới key "loginData"
      // Dữ liệu là mảng user, nếu chưa có thì tạo mới
      const storedData = localStorage.getItem("loginData");
      let users = storedData ? JSON.parse(storedData) : [];

      users.push({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        dob: formData.dob,
        password: formData.password,
      });

      localStorage.setItem("loginData", JSON.stringify(users));

      setShowModal(true);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 min-h-screen flex flex-col text-black dark:text-white">
      <Header />
      <main className="flex-grow flex justify-center items-start pt-40 pb-20 px-4">
        <form
          className="w-full max-w-xl space-y-8 text-sm font-sans"
          onSubmit={handleSubmit}
        >
          <h1 className="text-3xl font-bold pb-4">Join CineChao Membership</h1>
          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
            It is free and easy to join. Members receive a 10% reward on virtually every
            purchase. Redeem rewards in theater, website or mobile app and take
            advantage of special offers...
          </p>

          <hr className="border-t border-gray-200 dark:border-gray-600" />

          <div>
            <h2 className="text-lg font-semibold mb-2">Contact Information</h2>
            <p className="text-[10px] italic text-gray-500 dark:text-gray-400 mb-3">
              All fields are required to complete registration
            </p>

            <div className="flex gap-5 justify-center">
              <div className="flex flex-col">
                <input
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="First name"
                  className="w-[300px] h-10 px-3 text-sm border rounded-md text-gray-800 dark:text-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                />
                {errors.firstName && (
                  <span className="text-red-600 text-xs">This field is required</span>
                )}
                {errors.firstNameInvalid && (
                  <span className="text-red-600 text-xs">Only letters are allowed</span>
                )}
              </div>
              <div className="flex flex-col">
                <input
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Last name"
                  className="w-[300px] h-10 px-3 text-sm border rounded-md text-gray-800 dark:text-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                />
                {errors.lastName && (
                  <span className="text-red-600 text-xs">This field is required</span>
                )}
                {errors.lastNameInvalid && (
                  <span className="text-red-600 text-xs">Chỉ được nhập ký tự là chữ nhé</span>
                )}
              </div>
            </div>

            <div className="flex gap-5 justify-center mt-4">
              <div className="flex flex-col">
                <input
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email"
                  className="w-[300px] h-10 px-3 text-sm border rounded-md text-gray-800 dark:text-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                />
              </div>
              <div className="flex flex-col">
                <input
                  name="confirmEmail"
                  value={formData.confirmEmail}
                  onChange={handleChange}
                  placeholder="Confirm Email"
                  className="w-[300px] h-10 px-3 text-sm border rounded-md text-gray-800 dark:text-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                />
                {errors.emailMismatch && (
                  <span className="text-red-600 text-xs">Email và Confirm Email phải trùng nhau</span>
                )}
              </div>
            </div>
          </div>

          <hr className="border-t border-gray-200 dark:border-gray-600" />

          {/* ...giữ nguyên toàn bộ phần form như bạn đã viết... */}
          {/* Toàn bộ UI giữ nguyên, không thay đổi gì thêm */}
          {/* ... */}
          <div>
            <h2 className="text-lg font-semibold mt-5 mb-2">A Bit More About You</h2>
            <div className="flex flex-col items-center gap-3">
              <div className="flex gap-5">
                <input
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                  type="date"
                  className="w-[300px] h-10 px-3 text-sm border rounded-md text-gray-800 dark:text-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                />
                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Phone Number"
                  className="w-[300px] h-10 px-3 text-sm border rounded-md text-gray-800 dark:text-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm">Would you like to receive text message?</span>
                <div className="flex items-center gap-1 border border-gray-300 dark:border-gray-600 rounded-full p-1">
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, isMember: true }))}
                    className={`px-4 py-1 text-sm rounded-full font-medium transition-colors duration-300 ${
                      formData.isMember ? "bg-orange-500 text-white" : "bg-transparent text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, isMember: false }))}
                    className={`px-4 py-1 text-sm rounded-full font-medium transition-colors duration-300 ${
                      !formData.isMember ? "bg-orange-500 text-white" : "bg-transparent text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>
          </div>

          <hr className="border-t border-gray-200 dark:border-gray-600" />

          <div>
            <h2 className="text-lg font-semibold mt-5 mb-2">Create a Password</h2>
            <div className="flex flex-col items-center gap-3">
              <div className="flex gap-5 justify-center">
                <div className="relative w-[300px]">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Password"
                    className="w-full h-10 px-3 text-sm border rounded-md text-gray-800 dark:text-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                  />
                  <button
                    type="button"
                    className="absolute right-2 top-2 text-gray-500"
                    onClick={() => setShowPassword((prev) => !prev)}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                  {errors.password && (
                    <span className="text-red-600 text-xs">Password cannot be empty</span>
                  )}
                </div>
                <div className="relative w-[300px]">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm Password"
                    className="w-full h-10 px-3 text-sm border rounded-md text-gray-800 dark:text-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                  />
                  {errors.confirmPassword && (
                    <span className="text-red-600 text-xs">Password confirmation must match</span>
                  )}
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs w-[610px]">
                <input
                  type="checkbox"
                  name="agree"
                  checked={formData.agree}
                  onChange={handleChange}
                />
                I agree with the
                <span className="text-orange-500 cursor-pointer underline">
                  Terms of Use
                </span>
                and
                <span className="text-orange-500 cursor-pointer underline">
                  Privacy Policy
                </span>
              </label>
              {errors.agree && (
                <span className="text-red-600 text-xs">You must agree to the terms</span>
              )}
            </div>
          </div>

          <div className="flex justify-center">
            <button
              className="bg-orange-400 rounded-md text-white w-80 h-10 font-semibold text-xl"
              type="submit"
            >
              CREATE AN ACCOUNT
            </button>
          </div>
        </form>

        {/* Modal hiện sau khi đăng ký thành công */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-lg text-center max-w-xs">
              <p className="text-lg font-semibold mb-3">Account created successfully</p>
              <p>You will be redirected to login in {countdown} seconds...</p>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Register;
