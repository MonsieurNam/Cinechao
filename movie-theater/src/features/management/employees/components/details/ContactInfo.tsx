import { FaPhone, FaMapMarkerAlt, FaEnvelope } from "react-icons/fa";

interface Employee {
  email: string;
  phone_number: string;
  address_detail: string;
}

const ContactInfo = ({ employee }: { employee: Employee }) => (
  <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4 space-y-2 border border-gray-200 dark:border-gray-700">
    <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-2">
      Contact Information
    </h3>
    <div className="text-sm text-gray-800 dark:text-gray-300 space-y-2">
      <p className="flex items-center gap-2">
        <FaEnvelope className="text-orange-600 dark:text-orange-400" />
        {employee.email}
      </p>
      <p className="flex items-center gap-2">
        <FaPhone className="text-orange-600 dark:text-orange-400" />
        {employee.phone_number}
      </p>
      <p className="flex items-center gap-2">
        <FaMapMarkerAlt className="text-orange-600 dark:text-orange-400" />
        {employee.address_detail}
      </p>
    </div>
  </div>
);

export default ContactInfo;
