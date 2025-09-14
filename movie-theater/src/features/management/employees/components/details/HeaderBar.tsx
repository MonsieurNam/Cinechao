import { FaArrowLeft } from "react-icons/fa";
import { Button } from "@/components/ui/button";

const HeaderBar = ({ onBack }: { onBack: () => void }) => (
  <Button
    variant="ghost"
    onClick={onBack}
    className="text-gray-600 hover:text-black"
  >
    <FaArrowLeft className="mr-2" />
    Back to Employee List
  </Button>
);

export default HeaderBar;
