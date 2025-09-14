// src/features/management/product/components/ProductImageModal.tsx
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Props {
  open: boolean;
  imageUrl: string;
  name: string;
  onClose: () => void;
}

const ProductImageModal: React.FC<Props> = ({
  open,
  imageUrl,
  name,
  onClose,
}) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{name}</DialogTitle>
        </DialogHeader>
        <img
          src={imageUrl || "https://via.placeholder.com/300"}
          alt={name}
          className="w-full object-contain rounded-md"
        />
      </DialogContent>
    </Dialog>
  );
};

export default ProductImageModal;
