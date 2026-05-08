// src/components/cart/OrderSummary.jsx
import DefaultProductImage from "../../assets/no-image.png";
import { renderPrice } from "../../utils/renderPrice";

const OrderSummary = ({
    cartProducts,
    totalAmount,
    imageErrors,
    handleImageError,
    isCheckout = false
}) => {
    const taxRate = 0.15; // 15% tax rate
    const taxAmount = totalAmount * taxRate; // Calculate tax
    const finalTotal = totalAmount + taxAmount; // Total including tax
    return (
        <div className={`bg-white rounded-xl border border-light-200 p-6 shadow-sm ${isCheckout ? '' : 'md:sticky top-4 h-fit'}`}>
            <h3 className="font-bold text-light-800 text-lg mb-4">ملخص الطلب</h3>
            <div className="space-y-4 mb-6">
                {isCheckout ? (
                    cartProducts?.map(item => (
                        <div key={item.id} className="flex justify-between items-center">
                            <div className="flex items-center">
                                <img
                                    src={imageErrors[item.id] ? DefaultProductImage : "https://graduation-project-saif.runasp.net/" + item.productImage}
                                    alt={item.productName}
                                    className="w-16 h-16 object-contain rounded me-3"
                                    onError={() => handleImageError(item.id)}
                                />
                                <div>
                                    <h4 className="text-light-800">{item.productName}</h4>
                                    <span className="text-light-500 text-sm">
                                        {item.quantity} × {renderPrice(item.discountedPrice || item.price, "sm")}
                                    </span>
                                </div>
                            </div>
                            <span className="font-medium">
                                {renderPrice((item.discountedPrice || item.price) * item.quantity, "sm")}
                            </span>
                        </div>
                    ))
                ) : null}
            </div>

            <div className="border-t border-light-200 pt-4 space-y-3 mb-6">
                <div className="flex justify-between">
                    <span className="text-light-600">المجموع الفرعي</span>
                    <span className="font-medium">{renderPrice(totalAmount, "base")}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-light-600">الضريبة (15%)</span>
                    <span className="font-medium">{renderPrice(taxAmount, "base")}</span>
                </div>
                <div className="flex justify-between text-lg font-bold mt-3">
                    <span>المجموع النهائي</span>
                    <span>{renderPrice(finalTotal, "lg")}</span>
                </div>
            </div>
        </div>
    );
};

export default OrderSummary;