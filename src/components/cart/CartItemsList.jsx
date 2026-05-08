// src/components/cart/CartItemsList.jsx
import { FaTrash, FaPlus, FaMinus, FaSpinner } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import DefaultProductImage from "../../assets/no-image.png";
import { renderPrice } from '../../utils/renderPrice';
import { LazyLoadImage } from "react-lazy-load-image-component";

const CartItemsList = ({
    cartProducts,
    updatingItems,
    removingItemId,
    imageErrors,
    handleImageError,
    handleQuantityChange,
    removeItem
}) => {
    return (
        <div className="space-y-4">
            {cartProducts?.map((item, i) => {
                const isUpdating = updatingItems[item.id];
                const isRemoving = removingItemId === item.id;
                const itemTotal = item.discountedPrice * item.quantity;

                return (
                    <div
                        key={i}
                        className="bg-white rounded-xl border border-light-200 shadow-sm p-4 sm:p-6 hover:shadow-md transition-shadow"
                    >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 space-y-4 sm:space-y-0">
                            {/* Product image and name */}
                            <div className="flex items-center space-x-4">
                                <div className="relative">
                                    <LazyLoadImage
                                        src={"https://graduation-project-saif.runasp.net/" + item.productImage}
                                        alt={item.productName}
                                        className="w-20 h-20 sm:w-24 sm:h-24 object-contain rounded-lg"
                                        onError={(e) => e.target.src = DefaultProductImage}
                                    />
                                </div>
                                <div>
                                    <Link
                                        to={`/product/${item.productId}`}
                                        className="text-lg font-semibold text-light-800 hover:text-blue-600 line-clamp-2"
                                    >
                                        {item.productName}
                                    </Link>
                                    {/* Mobile price */}
                                    <div className="sm:hidden mt-2">
                                        {item.discountedPrice ? (
                                            <div className="flex items-center space-x-2">
                                                <span className="text-blue-600 font-semibold">
                                                    {renderPrice(item.discountedPrice, "base")}
                                                </span>
                                            </div>
                                        ) : (
                                            <span className="text-blue-600 font-semibold">
                                                {renderPrice(item.originalPrice, "sm")}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Price and quantity controls */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full space-y-4 sm:space-y-0">
                                {/* Price (desktop) */}
                                <div className="hidden sm:block">
                                    {item.discountedPrice ? (
                                        <div className="flex flex-col">
                                            <span className="text-blue-600 font-semibold">
                                                {renderPrice(item.discountedPrice, "base")}
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="text-blue-600 font-semibold">
                                            {renderPrice(item.originalPrice, "sm")}
                                        </span>
                                    )}
                                </div>

                                {/* Quantity controls */}
                                <div className="flex items-center space-x-2">
                                    <span className="text-light-600 sm:hidden">الكمية:</span>
                                    <div className="flex items-center border border-light-300 rounded-lg">
                                        <button
                                            onClick={() => handleQuantityChange(item.productId, -1)}
                                            disabled={isUpdating || isRemoving}
                                            className="w-10 h-10 flex items-center justify-center hover:bg-light-100 disabled:opacity-50 rounded-r-lg"
                                        >
                                            {isUpdating ? (
                                                <FaSpinner className="animate-spin" />
                                            ) : (
                                                <FaMinus className="text-sm" />
                                            )}
                                        </button>
                                        <span className="px-4 py-2 text-center min-w-[40px]">
                                            {isUpdating ? (
                                                <FaSpinner className="animate-spin mx-auto" />
                                            ) : item.quantity}
                                        </span>
                                        <button
                                            onClick={() => handleQuantityChange(item.productId, 1)}
                                            disabled={isUpdating || isRemoving}
                                            className="w-10 h-10 flex items-center justify-center hover:bg-light-100 disabled:opacity-50 rounded-l-lg"
                                        >
                                            {isUpdating ? (
                                                <FaSpinner className="animate-spin" />
                                            ) : (
                                                <FaPlus className="text-sm" />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Item total and remove button */}
                                <div className="flex items-center justify-between sm:justify-end space-x-4">
                                    <div className="flex items-center">
                                        <span className="sm:hidden text-light-600 me-2">المجموع:</span>
                                        <span className="font-semibold text-light-800">
                                            {renderPrice(itemTotal, "base")}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => removeItem(item.productId)}
                                        disabled={isRemoving || isUpdating}
                                        className="text-light-400 hover:text-red-500 disabled:opacity-50 flex items-center"
                                    >
                                        {isRemoving ? (
                                            <FaSpinner className="animate-spin me-1" />
                                        ) : (
                                            <FaTrash className="me-1" />
                                        )}
                                        <span className="sm:hidden">حذف</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default CartItemsList;